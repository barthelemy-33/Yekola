import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import mail from '@adonisjs/mail/services/main'
import User from '#models/user'
import { BrowserSession, SESSION_COOKIE } from '#tests/helpers/browser_session'
import { isolateEachTest, PASSWORD } from '#tests/helpers/auth'
import {
  type FakeMails,
  login,
  loginRemembered,
  NEW_PASSWORD,
  notices,
  verifiedUser,
} from '#tests/helpers/account'
import { googleRoundTrip, restoreGoogle } from '#tests/helpers/google'

function changePayload(currentPassword = PASSWORD) {
  return { currentPassword, password: NEW_PASSWORD, passwordConfirmation: NEW_PASSWORD }
}

test.group('Compte | changement de mot de passe', (group) => {
  isolateEachTest(group)
  let mails: FakeMails
  group.each.setup(() => {
    mails = mail.fake().mails
  })
  group.each.teardown(() => restoreGoogle())

  test('nouveau mot de passe accepté, ancien refusé', async ({ client }) => {
    await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.put('/api/account/password', changePayload())

    response.assertStatus(200)
    await User.verifyCredentials('awa@yekola.dev', NEW_PASSWORD)
    const other = new BrowserSession(client)
    await other.fetchCsrfToken()
    const old = await other.post('/api/auth/login', { email: 'awa@yekola.dev', password: PASSWORD })
    old.assertStatus(400)
  })

  test('autres appareils déconnectés, celui-ci reste connecté', async ({ client, assert }) => {
    const user = await verifiedUser()
    const phone = new BrowserSession(client)
    await loginRemembered(phone)
    const computer = new BrowserSession(client)
    await login(computer)

    await computer.put('/api/account/password', changePayload())

    const phoneMe = await phone.get('/api/auth/me')
    phoneMe.assertStatus(401)
    phone.forgetCookie(SESSION_COOKIE)
    const phoneRemember = await phone.get('/api/auth/me')
    phoneRemember.assertStatus(401)
    const computerMe = await computer.get('/api/auth/me')
    computerMe.assertStatus(200)
    // L'ordinateur n'avait pas « se souvenir de moi » : aucun jeton
    assert.lengthOf(await db.from('remember_me_tokens').where('tokenable_id', user.id), 0)
  })

  test('email de prévention', async ({ client, assert }) => {
    await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)

    await browser.put('/api/account/password', changePayload())

    const sent = notices(mails, 'password_changed')
    assert.lengthOf(sent, 1)
    sent[0].message.assertTo('awa@yekola.dev')
    sent[0].message.assertSubject('Le mot de passe de ton compte Yekola a changé')
  })

  test('mot de passe actuel faux : refusé, rien ne change', async ({ client, assert }) => {
    await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.put('/api/account/password', changePayload('mauvais12345'))

    response.assertStatus(422)
    assert.equal(response.body().errors[0].code, 'E_WRONG_PASSWORD')
    await User.verifyCredentials('awa@yekola.dev', PASSWORD)
    mails.assertNoneQueued()
  })

  test('confirmation différente : erreur de validation', async ({ client }) => {
    await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.put('/api/account/password', {
      currentPassword: PASSWORD,
      password: NEW_PASSWORD,
      passwordConfirmation: 'autrechose123',
    })

    response.assertStatus(422)
  })

  test('5 essais faux : bloqué 15 minutes, même avec le bon', async ({ client }) => {
    await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)

    for (let index = 0; index < 5; index++) {
      const response = await browser.put('/api/account/password', changePayload('mauvais12345'))
      response.assertStatus(422)
    }
    const right = await browser.put('/api/account/password', changePayload())

    right.assertStatus(429)
  })

  test('compte Google sans mot de passe : E_NO_PASSWORD', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await googleRoundTrip(browser, { id: 'google-awa', email: 'awa@yekola.dev' })
    await browser.fetchCsrfToken()

    const response = await browser.put('/api/account/password', changePayload('nimportequoi1'))

    response.assertStatus(422)
    assert.equal(response.body().errors[0].code, 'E_NO_PASSWORD')
  })
})
