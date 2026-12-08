import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import mail from '@adonisjs/mail/services/main'
import { DateTime } from 'luxon'
import User from '#models/user'
import EmailCodeNotification from '#mails/email_code_notification'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login, signupPayload } from '#tests/helpers/auth'
import { seedCatalogue } from '#tests/helpers/catalogue'

type FakeMails = ReturnType<typeof mail.fake>['mails']

/**
 * Le code du dernier email en file pour cet usage.
 */
function lastCode(mails: FakeMails, purpose: 'verify_email' | 'reset_password') {
  const queued = mails.queued((email) => (email as EmailCodeNotification).purpose === purpose)
  const last = queued[queued.length - 1] as EmailCodeNotification
  return last.code
}

function wrongCodeFor(code: string) {
  if (code === '000000') {
    return '111111'
  }
  return '000000'
}

async function isVerified(email = 'awa@yekola.dev') {
  const user = await User.findByOrFail('email', email)
  return user.emailVerified
}

async function signup(browser: BrowserSession) {
  await browser.fetchCsrfToken()
  const response = await browser.post('/api/auth/signup', signupPayload())
  response.assertStatus(201)
  return response
}

test.group('Compte | vérification de l’email', (group) => {
  isolateEachTest(group)
  let mails: FakeMails
  group.each.setup(() => {
    mails = mail.fake().mails
  })

  test('inscription : un code part, l’email n’est pas encore vérifié', async ({
    client,
    assert,
  }) => {
    const browser = new BrowserSession(client)

    const response = await signup(browser)

    assert.isFalse(response.body().data.emailVerified)
    mails.assertQueuedCount(1)
    mails.assertQueued(EmailCodeNotification, (email) => {
      assert.equal(email.purpose, 'verify_email')
      email.message.assertTo('awa@yekola.dev')
      email.message.assertSubject('Ton code pour vérifier ton email Yekola')
      email.message.assertTextIncludes(email.code)
      return true
    })
  })

  test('sans email vérifié, on apprend quand même', async ({ client }) => {
    await seedCatalogue()
    const browser = new BrowserSession(client)
    await signup(browser)

    const enroll = await browser.post('/api/courses/html/enroll')

    enroll.assertStatus(201)
  })

  test('bon code : email vérifié, visible dans /me', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await signup(browser)

    const response = await browser.post('/api/account/email/verify', {
      code: lastCode(mails, 'verify_email'),
    })

    response.assertStatus(200)
    assert.isTrue(response.body().data.emailVerified)
    assert.isTrue(await isVerified())
    const me = await browser.get('/api/auth/me')
    assert.isTrue(me.body().data.emailVerified)
  })

  test('code faux ou expiré : 422 E_INVALID_CODE, email non vérifié', async ({
    client,
    assert,
  }) => {
    const browser = new BrowserSession(client)
    await signup(browser)
    const code = lastCode(mails, 'verify_email')

    const wrong = await browser.post('/api/account/email/verify', { code: wrongCodeFor(code) })
    await db
      .from('email_codes')
      .update({ expires_at: DateTime.now().minus({ minutes: 1 }).toJSDate() })
    const expired = await browser.post('/api/account/email/verify', { code })

    wrong.assertStatus(422)
    expired.assertStatus(422)
    assert.equal(wrong.body().errors[0].code, 'E_INVALID_CODE')
    assert.deepEqual(wrong.body(), expired.body())
    assert.isFalse(await isVerified())
  })

  test('5 codes faux : le code est détruit, même le bon est refusé', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await signup(browser)
    const code = lastCode(mails, 'verify_email')

    for (let attempt = 1; attempt <= 5; attempt++) {
      await browser.post('/api/account/email/verify', { code: wrongCodeFor(code) })
    }
    const right = await browser.post('/api/account/email/verify', { code })

    right.assertStatus(422)
    assert.isFalse(await isVerified())
  })

  test('usage unique : le code ne sert qu’une fois', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await signup(browser)
    const code = lastCode(mails, 'verify_email')
    await browser.post('/api/account/email/verify', { code })
    assert.lengthOf(await db.from('email_codes'), 0)

    // Déjà vérifié : la réponse reste 200, rien ne change
    const again = await browser.post('/api/account/email/verify', { code })
    again.assertStatus(200)
    assert.isTrue(again.body().data.emailVerified)
  })

  test('renvoi : nouveau code, l’ancien ne marche plus', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await signup(browser)
    const first = lastCode(mails, 'verify_email')

    const resend = await browser.post('/api/account/email/verification')
    const second = lastCode(mails, 'verify_email')

    resend.assertStatus(200)
    assert.include(resend.body().message, 'awa@yekola.dev')
    mails.assertQueuedCount(2)
    if (first !== second) {
      const old = await browser.post('/api/account/email/verify', { code: first })
      old.assertStatus(422)
    }
    const response = await browser.post('/api/account/email/verify', { code: second })
    response.assertStatus(200)
  })

  test('renvoi : rien ne part si l’email est déjà vérifié', async ({ client, assert }) => {
    const user = await createUser()
    user.emailVerifiedAt = DateTime.now()
    await user.save()
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.post('/api/account/email/verification')

    response.assertStatus(200)
    assert.equal(response.body().message, 'Ton adresse email est déjà vérifiée.')
    mails.assertNoneQueued()
  })

  test('visiteur : 401 sur les deux routes', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const send = await browser.post('/api/account/email/verification')
    const verify = await browser.post('/api/account/email/verify', { code: '123456' })

    send.assertStatus(401)
    verify.assertStatus(401)
  })

  test('un code de mot de passe oublié ne vérifie pas l’email', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await signup(browser)
    await browser.post('/api/auth/password/forgot', { email: 'awa@yekola.dev' })
    const resetCode = lastCode(mails, 'reset_password')
    let verifyCode = lastCode(mails, 'verify_email')
    if (verifyCode === resetCode) {
      // Très improbable : on retire un code de vérification différent
      await browser.post('/api/account/email/verification')
      verifyCode = lastCode(mails, 'verify_email')
    }

    const response = await browser.post('/api/account/email/verify', { code: resetCode })

    response.assertStatus(422)
    assert.isFalse(await isVerified())
    // Le code de mot de passe oublié marche toujours pour son usage
    const row = await db.from('email_codes').where('purpose', 'reset_password').first()
    assert.exists(row)
  })

  test('un code de vérification ne change pas le mot de passe', async ({ client }) => {
    const browser = new BrowserSession(client)
    await signup(browser)

    const response = await browser.post('/api/auth/password/reset', {
      email: 'awa@yekola.dev',
      code: lastCode(mails, 'verify_email'),
      password: 'nouveaumotdepasse456',
      passwordConfirmation: 'nouveaumotdepasse456',
    })

    response.assertStatus(422)
  })

  test('mot de passe réinitialisé : l’email devient vérifié', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    await browser.post('/api/auth/password/forgot', { email: 'awa@yekola.dev' })

    const response = await browser.post('/api/auth/password/reset', {
      email: 'awa@yekola.dev',
      code: lastCode(mails, 'reset_password'),
      password: 'nouveaumotdepasse456',
      passwordConfirmation: 'nouveaumotdepasse456',
    })

    response.assertStatus(200)
    assert.isTrue(await isVerified())
  })

  test('une date de vérification existante n’est pas écrasée', async ({ client, assert }) => {
    const verifiedAt = DateTime.fromISO('2026-01-15T10:00:00Z')
    const user = await createUser()
    user.emailVerifiedAt = verifiedAt
    await user.save()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    await browser.post('/api/auth/password/forgot', { email: 'awa@yekola.dev' })

    await browser.post('/api/auth/password/reset', {
      email: 'awa@yekola.dev',
      code: lastCode(mails, 'reset_password'),
      password: 'nouveaumotdepasse456',
      passwordConfirmation: 'nouveaumotdepasse456',
    })

    await user.refresh()
    assert.equal(user.emailVerifiedAt!.toMillis(), verifiedAt.toMillis())
  })
})

test.group('Compte | vérification de l’email : limites', (group) => {
  isolateEachTest(group)
  group.each.setup(() => {
    mail.fake()
  })

  test('renvoi : 3 par heure par compte', async ({ client }) => {
    const browser = new BrowserSession(client)
    await signup(browser)

    for (let index = 0; index < 3; index++) {
      const response = await browser.post(
        '/api/account/email/verification',
        {},
        {
          ip: `10.0.0.${index + 1}`,
        }
      )
      response.assertStatus(200)
    }
    const fourth = await browser.post('/api/account/email/verification', {}, { ip: '10.0.0.9' })

    fourth.assertStatus(429)
  })

  test('renvoi : 10 par heure par IP', async ({ client, assert }) => {
    const browsers: BrowserSession[] = []
    for (let index = 0; index < 4; index++) {
      await createUser(`eleve${index}@yekola.dev`)
      const browser = new BrowserSession(client)
      await login(browser, `eleve${index}@yekola.dev`)
      browsers.push(browser)
    }

    let accepted = 0
    for (const browser of browsers) {
      for (let index = 0; index < 3; index++) {
        const response = await browser.post(
          '/api/account/email/verification',
          {},
          {
            ip: '10.0.0.1',
          }
        )
        if (response.status() === 200) {
          accepted++
        }
      }
    }

    // 4 comptes × 3 renvois = 12 demandes, mais l'IP s'arrête à 10
    assert.equal(accepted, 10)
  })

  test('saisie : 20 essais par IP toutes les 15 minutes', async ({ client }) => {
    const browser = new BrowserSession(client)
    await signup(browser)

    for (let index = 0; index < 20; index++) {
      const response = await browser.post(
        '/api/account/email/verify',
        { code: 'abcdef' },
        {
          ip: '10.0.0.1',
        }
      )
      response.assertStatus(422)
    }
    const blocked = await browser.post(
      '/api/account/email/verify',
      { code: '123456' },
      {
        ip: '10.0.0.1',
      }
    )

    blocked.assertStatus(429)
  })
})
