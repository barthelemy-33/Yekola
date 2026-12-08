import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import mail from '@adonisjs/mail/services/main'
import User from '#models/user'
import EmailCodeNotification from '#mails/email_code_notification'
import { BrowserSession, SESSION_COOKIE } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, PASSWORD } from '#tests/helpers/auth'
import {
  type FakeMails,
  lastCode,
  login,
  loginRemembered,
  notices,
  verifiedUser,
} from '#tests/helpers/account'
import { googleRoundTrip, restoreGoogle } from '#tests/helpers/google'

test.group('Compte | changement d’email', (group) => {
  isolateEachTest(group)
  let mails: FakeMails
  group.each.setup(() => {
    mails = mail.fake().mails
  })
  group.each.teardown(() => restoreGoogle())

  test('immédiat : nouvel email non vérifié, code envoyé à la nouvelle adresse', async ({
    client,
    assert,
  }) => {
    await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.put('/api/account/email', {
      email: 'Awa.Nouvelle@Yekola.dev',
      password: PASSWORD,
    })

    response.assertStatus(200)
    assert.equal(response.body().data.email, 'awa.nouvelle@yekola.dev')
    assert.isFalse(response.body().data.emailVerified)
    const code = lastCode(mails, 'verify_email')
    mails.assertQueued(EmailCodeNotification, (email) => {
      email.message.assertTo('awa.nouvelle@yekola.dev')
      return true
    })
    // Le code vérifie la nouvelle adresse
    const verify = await browser.post('/api/account/email/verify', { code })
    verify.assertStatus(200)
    assert.isTrue(verify.body().data.emailVerified)
  })

  test('email de prévention à l’ancienne adresse, nouvelle adresse masquée', async ({
    client,
    assert,
  }) => {
    await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)

    await browser.put('/api/account/email', { email: 'nouvelle@yekola.dev', password: PASSWORD })

    const sent = notices(mails, 'email_changed')
    assert.lengthOf(sent, 1)
    sent[0].message.assertTo('awa@yekola.dev')
    sent[0].message.assertSubject('L’email de ton compte Yekola a changé')
    sent[0].message.assertTextIncludes('n***@yekola.dev')
  })

  test('les anciens codes ne marchent plus', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)
    await browser.post('/api/auth/password/forgot', { email: 'awa@yekola.dev' })
    await browser.post('/api/account/email/verification')
    const oldReset = lastCode(mails, 'reset_password')
    const oldVerify = lastCode(mails, 'verify_email')

    await browser.put('/api/account/email', { email: 'nouvelle@yekola.dev', password: PASSWORD })

    const user = await User.findByOrFail('email', 'nouvelle@yekola.dev')
    const codes = await db.from('email_codes').where('user_id', user.id)
    // Seul le nouveau code de vérification existe
    assert.lengthOf(codes, 1)
    assert.equal(codes[0].purpose, 'verify_email')
    const reset = await browser.post('/api/auth/password/reset', {
      email: 'nouvelle@yekola.dev',
      code: oldReset,
      password: 'nouveaumotdepasse456',
      passwordConfirmation: 'nouveaumotdepasse456',
    })
    reset.assertStatus(422)
    if (oldVerify !== lastCode(mails, 'verify_email')) {
      const verify = await browser.post('/api/account/email/verify', { code: oldVerify })
      verify.assertStatus(422)
    }
  })

  test('les autres appareils sont déconnectés, celui-ci reste connecté', async ({
    client,
    assert,
  }) => {
    const user = await verifiedUser()
    const phone = new BrowserSession(client)
    await loginRemembered(phone)
    const computer = new BrowserSession(client)
    await loginRemembered(computer)

    await computer.put('/api/account/email', { email: 'nouvelle@yekola.dev', password: PASSWORD })

    const phoneMe = await phone.get('/api/auth/me')
    phoneMe.assertStatus(401)
    phone.forgetCookie(SESSION_COOKIE)
    const phoneRemember = await phone.get('/api/auth/me')
    phoneRemember.assertStatus(401)

    const computerMe = await computer.get('/api/auth/me')
    computerMe.assertStatus(200)
    // L'appareil courant garde « se souvenir de moi » (nouveau jeton)
    computer.forgetCookie(SESSION_COOKIE)
    const computerRemember = await computer.get('/api/auth/me')
    computerRemember.assertStatus(200)
    const tokens = await db.from('remember_me_tokens').where('tokenable_id', user.id)
    assert.lengthOf(tokens, 1)
  })

  test('mot de passe faux ou absent : refusé, rien ne change', async ({ client, assert }) => {
    await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const wrong = await browser.put('/api/account/email', {
      email: 'nouvelle@yekola.dev',
      password: 'pasleboncode1',
    })
    const missing = await browser.put('/api/account/email', { email: 'nouvelle@yekola.dev' })

    wrong.assertStatus(422)
    assert.equal(wrong.body().errors[0].code, 'E_WRONG_PASSWORD')
    missing.assertStatus(422)
    const user = await User.findByOrFail('email', 'awa@yekola.dev')
    assert.isNotNull(user.emailVerifiedAt)
    mails.assertNoneQueued()
  })

  test('email déjà pris : même message qu’à l’inscription', async ({ client, assert }) => {
    await verifiedUser()
    await createUser('pris@yekola.dev')
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.put('/api/account/email', {
      email: 'pris@yekola.dev',
      password: PASSWORD,
    })

    response.assertStatus(422)
    assert.equal(response.body().errors[0].field, 'email')
    assert.equal(response.body().errors[0].message, 'Un compte existe déjà avec cet email.')
  })

  test('même email qu’avant : rien ne change', async ({ client, assert }) => {
    await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.put('/api/account/email', {
      email: 'AWA@yekola.dev',
      password: 'peuimporte123',
    })

    response.assertStatus(200)
    assert.isTrue(response.body().data.emailVerified)
    mails.assertNoneQueued()
  })

  test('3 changements par heure', async ({ client }) => {
    await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)

    for (let index = 1; index <= 3; index++) {
      const response = await browser.put('/api/account/email', {
        email: `awa${index}@yekola.dev`,
        password: PASSWORD,
      })
      response.assertStatus(200)
    }
    const fourth = await browser.put('/api/account/email', {
      email: 'awa4@yekola.dev',
      password: PASSWORD,
    })

    fourth.assertStatus(429)
  })

  test('5 mots de passe faux : bloqué, même avec le bon', async ({ client }) => {
    await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)

    for (let index = 0; index < 5; index++) {
      await browser.put('/api/account/password', {
        currentPassword: 'mauvais12345',
        password: 'nouveaumotdepasse456',
        passwordConfirmation: 'nouveaumotdepasse456',
      })
    }
    const right = await browser.put('/api/account/email', {
      email: 'nouvelle@yekola.dev',
      password: PASSWORD,
    })

    right.assertStatus(429)
  })

  test('compte Google sans mot de passe : confirmation par code', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await googleRoundTrip(browser, { id: 'google-awa', email: 'awa@yekola.dev' })
    await browser.fetchCsrfToken()

    const withoutCode = await browser.put('/api/account/email', { email: 'nouvelle@yekola.dev' })
    const ask = await browser.post('/api/account/confirmation-code', { action: 'change_email' })
    const code = lastCode(mails, 'change_email')
    const withCode = await browser.put('/api/account/email', {
      email: 'nouvelle@yekola.dev',
      code,
    })

    withoutCode.assertStatus(422)
    assert.equal(withoutCode.body().errors[0].code, 'E_INVALID_CODE')
    ask.assertStatus(200)
    mails.assertQueued(EmailCodeNotification, (email) => {
      if (email.purpose !== 'change_email') {
        return false
      }
      // Le code part vers l'email ACTUEL du compte
      email.message.assertTo('awa@yekola.dev')
      return true
    })
    withCode.assertStatus(200)
    assert.equal(withCode.body().data.email, 'nouvelle@yekola.dev')
  })

  test('un code de suppression ne change pas l’email', async ({ client }) => {
    const browser = new BrowserSession(client)
    await googleRoundTrip(browser, { id: 'google-awa', email: 'awa@yekola.dev' })
    await browser.fetchCsrfToken()
    await browser.post('/api/account/confirmation-code', { action: 'delete_account' })

    const response = await browser.put('/api/account/email', {
      email: 'nouvelle@yekola.dev',
      code: lastCode(mails, 'delete_account'),
    })

    response.assertStatus(422)
  })

  test('code de confirmation refusé pour un compte avec mot de passe', async ({
    client,
    assert,
  }) => {
    await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.post('/api/account/confirmation-code', {
      action: 'change_email',
    })

    response.assertStatus(422)
    assert.equal(response.body().errors[0].code, 'E_USE_PASSWORD')
    mails.assertNoneQueued()
  })
})
