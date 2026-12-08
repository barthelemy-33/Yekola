import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import mail from '@adonisjs/mail/services/main'
import { DateTime } from 'luxon'
import User from '#models/user'
import EmailCodeNotification from '#mails/email_code_notification'
import { BrowserSession, SESSION_COOKIE } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login, PASSWORD } from '#tests/helpers/auth'

const NEW_PASSWORD = 'nouveaumotdepasse456'

type FakeMails = ReturnType<typeof mail.fake>['mails']

/**
 * Le code du dernier email en file (le seul endroit où il existe en clair).
 */
function lastCode(mails: FakeMails) {
  const queued = mails.queued()
  const last = queued[queued.length - 1] as EmailCodeNotification
  return last.code
}

async function askCode(browser: BrowserSession, email = 'awa@yekola.dev', ip?: string) {
  return browser.post('/api/auth/password/forgot', { email }, { ip })
}

function resetPayload(code: string, overrides: Record<string, unknown> = {}) {
  return {
    email: 'awa@yekola.dev',
    code,
    password: NEW_PASSWORD,
    passwordConfirmation: NEW_PASSWORD,
    ...overrides,
  }
}

async function countRememberTokens(userId: number) {
  const rows = await db.from('remember_me_tokens').where('tokenable_id', userId).count('* as total')
  return Number(rows[0].total)
}

test.group('Auth | mot de passe oublié', (group) => {
  isolateEachTest(group)
  let mails: FakeMails
  group.each.setup(() => {
    mails = mail.fake().mails
    return () => mail.restore()
  })

  test('même réponse que le compte existe ou non ; email seulement si le compte existe', async ({
    client,
    assert,
  }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const known = await askCode(browser)
    const unknown = await askCode(browser, 'personne@yekola.dev')

    known.assertStatus(202)
    unknown.assertStatus(202)
    assert.deepEqual(known.body(), unknown.body())
    mails.assertQueuedCount(1)
    mails.assertQueued(EmailCodeNotification, (email) => {
      email.message.assertTo('awa@yekola.dev')
      email.message.assertSubject('Ton code pour changer de mot de passe Yekola')
      email.message.assertTextIncludes(email.code)
      email.message.assertTextIncludes('15 minutes')
      return true
    })
  })

  test('le code est un nombre de 6 chiffres, stocké haché', async ({ client, assert }) => {
    const user = await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    await askCode(browser)

    const code = lastCode(mails)
    assert.match(code, /^\d{6}$/)
    const row = await db.from('email_codes').where('user_id', user.id).firstOrFail()
    assert.equal(row.purpose, 'reset_password')
    assert.lengthOf(row.code_hash, 64)
    assert.notInclude(row.code_hash, code)
  })

  test('email en anglais pour un compte en anglais', async ({ client }) => {
    const user = await createUser()
    user.locale = 'en'
    await user.save()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    await askCode(browser)

    mails.assertQueued(EmailCodeNotification, (email) => {
      email.message.assertSubject('Your code to change your Yekola password')
      email.message.assertTextIncludes('valid for 15 minutes')
      return true
    })
  })

  test('une nouvelle demande remplace le code précédent', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    await askCode(browser)
    const first = lastCode(mails)
    await askCode(browser)
    const second = lastCode(mails)

    if (first !== second) {
      const old = await browser.post('/api/auth/password/reset', resetPayload(first))
      old.assertStatus(422)
    }
    const response = await browser.post('/api/auth/password/reset', resetPayload(second))
    response.assertStatus(200)
  })

  test('bon code : mot de passe changé, ancien refusé, nouveau accepté', async ({
    client,
    assert,
  }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    await askCode(browser)

    const response = await browser.post('/api/auth/password/reset', resetPayload(lastCode(mails)))

    response.assertStatus(200)
    assert.equal(
      response.body().message,
      'Mot de passe changé. Connecte-toi avec ton nouveau mot de passe.'
    )
    const oldLogin = await browser.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: PASSWORD,
    })
    oldLogin.assertStatus(400)
    const newLogin = await browser.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: NEW_PASSWORD,
    })
    newLogin.assertStatus(200)
  })

  test('usage unique : le même code ne marche pas deux fois', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    await askCode(browser)
    const code = lastCode(mails)

    const first = await browser.post('/api/auth/password/reset', resetPayload(code))
    first.assertStatus(200)
    await browser.fetchCsrfToken()
    const second = await browser.post(
      '/api/auth/password/reset',
      resetPayload(code, { password: 'encoreunautre789', passwordConfirmation: 'encoreunautre789' })
    )

    second.assertStatus(422)
  })

  test('même erreur pour un email inconnu, un code faux ou un code expiré', async ({
    client,
    assert,
  }) => {
    const user = await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    await askCode(browser)
    const code = lastCode(mails)
    let wrong = '000000'
    if (code === wrong) {
      wrong = '111111'
    }

    const unknownEmail = await browser.post(
      '/api/auth/password/reset',
      resetPayload(code, { email: 'personne@yekola.dev' })
    )
    const wrongCode = await browser.post('/api/auth/password/reset', resetPayload(wrong))
    await db
      .from('email_codes')
      .where('user_id', user.id)
      .update({ expires_at: DateTime.now().minus({ minutes: 1 }).toJSDate() })
    const expired = await browser.post('/api/auth/password/reset', resetPayload(code))

    unknownEmail.assertStatus(422)
    wrongCode.assertStatus(422)
    expired.assertStatus(422)
    assert.deepEqual(unknownEmail.body(), wrongCode.body())
    assert.deepEqual(wrongCode.body(), expired.body())
    assert.equal(wrongCode.body().errors[0].code, 'E_INVALID_CODE')
    // Le code expiré a été détruit
    const rows = await db.from('email_codes').where('user_id', user.id)
    assert.lengthOf(rows, 0)
    // Le mot de passe n'a pas changé
    await User.verifyCredentials('awa@yekola.dev', PASSWORD)
  })

  test('5 codes faux : le code est détruit, même le bon est refusé', async ({ client, assert }) => {
    const user = await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    await askCode(browser)
    const code = lastCode(mails)
    let wrong = '000000'
    if (code === wrong) {
      wrong = '111111'
    }

    for (let attempt = 1; attempt <= 4; attempt++) {
      await browser.post('/api/auth/password/reset', resetPayload(wrong))
    }
    const row = await db.from('email_codes').where('user_id', user.id).firstOrFail()
    assert.equal(row.attempts, 4)
    await browser.post('/api/auth/password/reset', resetPayload(wrong))
    const right = await browser.post('/api/auth/password/reset', resetPayload(code))

    right.assertStatus(422)
    const rows = await db.from('email_codes').where('user_id', user.id)
    assert.lengthOf(rows, 0)
  })

  test('code mal formé : erreur de validation traduite', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post('/api/auth/password/reset', resetPayload('12ab56'))

    response.assertStatus(422)
    assert.equal(response.body().errors[0].field, 'code')
    assert.equal(response.body().errors[0].message, 'Le champ « code » n’a pas le bon format.')
  })

  test('après le changement, toutes les sessions sont fermées', async ({ client, assert }) => {
    const user = await createUser()
    // Téléphone : connecté avec « se souvenir de moi »
    const phone = new BrowserSession(client)
    await phone.fetchCsrfToken()
    await phone.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: PASSWORD,
      rememberMe: true,
    })
    // Ordinateur : connecté, c'est lui qui change le mot de passe
    const computer = new BrowserSession(client)
    await login(computer)
    assert.equal(await countRememberTokens(user.id), 1)

    await askCode(computer)
    const reset = await computer.post('/api/auth/password/reset', resetPayload(lastCode(mails)))
    reset.assertStatus(200)

    // Plus aucun jeton « se souvenir de moi »
    assert.equal(await countRememberTokens(user.id), 0)
    // L'ordinateur doit se reconnecter
    const computerMe = await computer.get('/api/auth/me')
    computerMe.assertStatus(401)
    // Le téléphone aussi, avec sa session…
    const phoneMe = await phone.get('/api/auth/me')
    phoneMe.assertStatus(401)
  })

  test('après le changement, le cookie « se souvenir de moi » ne reconnecte plus', async ({
    client,
  }) => {
    await createUser()
    const phone = new BrowserSession(client)
    await phone.fetchCsrfToken()
    await phone.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: PASSWORD,
      rememberMe: true,
    })
    const other = new BrowserSession(client)
    await other.fetchCsrfToken()
    await askCode(other)
    await other.post('/api/auth/password/reset', resetPayload(lastCode(mails)))

    // Session expirée : il ne reste que le cookie « se souvenir de moi »
    phone.forgetCookie(SESSION_COOKIE)
    const me = await phone.get('/api/auth/me')

    me.assertStatus(401)
  })

  test('une session ouverte après le changement fonctionne', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    await askCode(browser)
    await browser.post('/api/auth/password/reset', resetPayload(lastCode(mails)))

    await browser.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: NEW_PASSWORD,
      rememberMe: true,
    })
    const me = await browser.get('/api/auth/me')
    me.assertStatus(200)

    // Et la reconnexion par « se souvenir de moi » aussi
    browser.forgetCookie(SESSION_COOKIE)
    const again = await browser.get('/api/auth/me')
    again.assertStatus(200)
  })
})

test.group('Auth | mot de passe oublié : limites', (group) => {
  isolateEachTest(group)
  let mails: FakeMails
  group.each.setup(() => {
    mails = mail.fake().mails
    return () => mail.restore()
  })

  test('3 demandes par heure et par email', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    for (let index = 0; index < 3; index++) {
      const response = await askCode(browser, 'awa@yekola.dev', `10.0.0.${index + 1}`)
      response.assertStatus(202)
    }
    const fourth = await askCode(browser, 'awa@yekola.dev', '10.0.0.9')

    fourth.assertStatus(429)
    mails.assertQueuedCount(3)
  })

  test('la limite par email compte aussi les emails inconnus', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    for (let index = 0; index < 3; index++) {
      await askCode(browser, 'personne@yekola.dev')
    }
    const fourth = await askCode(browser, 'personne@yekola.dev')

    fourth.assertStatus(429)
  })

  test('10 demandes par heure et par IP', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    for (let index = 0; index < 10; index++) {
      const response = await askCode(browser, `eleve${index}@yekola.dev`, '10.0.0.1')
      response.assertStatus(202)
    }
    const blocked = await askCode(browser, 'eleve99@yekola.dev', '10.0.0.1')
    const otherIp = await askCode(browser, 'eleve99@yekola.dev', '10.0.0.2')

    blocked.assertStatus(429)
    otherIp.assertStatus(202)
  })

  test('20 essais de code par IP toutes les 15 minutes', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    for (let index = 0; index < 20; index++) {
      const response = await browser.post('/api/auth/password/reset', resetPayload('123456'), {
        ip: '10.0.0.1',
      })
      response.assertStatus(422)
    }
    const blocked = await browser.post('/api/auth/password/reset', resetPayload('123456'), {
      ip: '10.0.0.1',
    })

    blocked.assertStatus(429)
  })
})
