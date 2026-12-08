import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import User from '#models/user'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login } from '#tests/helpers/auth'
import { googleRoundTrip, restoreGoogle } from '#tests/helpers/google'

const LINK_URL = '/api/account/google/redirect'

async function verifiedUser(email = 'awa@yekola.dev') {
  const user = await createUser(email)
  user.emailVerifiedAt = DateTime.now()
  await user.save()
  return user
}

async function loggedIn(client: ConstructorParameters<typeof BrowserSession>[0], email?: string) {
  const browser = new BrowserSession(client)
  await login(browser, email)
  return browser
}

test.group('Google | relier depuis les réglages', (group) => {
  isolateEachTest(group)
  group.each.teardown(() => restoreGoogle())

  test('email Google différent mais confirmé : relié', async ({ client, assert }) => {
    const user = await verifiedUser()
    const browser = await loggedIn(client)

    const result = await googleRoundTrip(
      browser,
      { id: 'google-awa', email: 'awa.perso@gmail.com' },
      LINK_URL
    )

    assert.deepEqual(result, { path: '/google', intent: 'link', status: 'ok', code: null })
    const identities = await db.from('user_identities').where('user_id', user.id)
    assert.lengthOf(identities, 1)
    assert.equal(identities[0].email, 'awa.perso@gmail.com')
    const me = await browser.get('/api/auth/me')
    assert.isTrue(me.body().data.googleLinked)
    // Le compte garde son email et son mot de passe
    assert.equal(me.body().data.email, 'awa@yekola.dev')
    assert.isTrue(me.body().data.hasPassword)
  })

  test('email du compte non vérifié : 403 E_EMAIL_NOT_VERIFIED', async ({ client, assert }) => {
    await createUser()
    const browser = await loggedIn(client)

    const response = await browser.get(LINK_URL, { followRedirects: false })

    response.assertStatus(403)
    assert.equal(response.body().errors[0].code, 'E_EMAIL_NOT_VERIFIED')
  })

  test('visiteur : 401', async ({ client }) => {
    const browser = new BrowserSession(client)

    const response = await browser.get(LINK_URL, { followRedirects: false })

    response.assertStatus(401)
  })

  test('Google déjà relié à un autre compte : refusé', async ({ client, assert }) => {
    const other = await verifiedUser('autre@yekola.dev')
    const otherBrowser = await loggedIn(client, 'autre@yekola.dev')
    await googleRoundTrip(otherBrowser, { id: 'google-x', email: 'x@gmail.com' }, LINK_URL)
    const user = await verifiedUser()
    const browser = await loggedIn(client)

    const result = await googleRoundTrip(
      browser,
      { id: 'google-x', email: 'x@gmail.com' },
      LINK_URL
    )

    assert.equal(result.code, 'E_GOOGLE_ALREADY_LINKED')
    assert.lengthOf(await db.from('user_identities').where('user_id', user.id), 0)
    assert.lengthOf(await db.from('user_identities').where('user_id', other.id), 1)
  })

  test('compte déjà relié à un Google : un second est refusé', async ({ client, assert }) => {
    const user = await verifiedUser()
    const browser = await loggedIn(client)
    await googleRoundTrip(browser, { id: 'google-1', email: 'un@gmail.com' }, LINK_URL)

    const result = await googleRoundTrip(
      browser,
      { id: 'google-2', email: 'deux@gmail.com' },
      LINK_URL
    )

    assert.equal(result.code, 'E_GOOGLE_ACCOUNT_HAS_GOOGLE')
    const identities = await db.from('user_identities').where('user_id', user.id)
    assert.lengthOf(identities, 1)
    assert.equal(identities[0].provider_user_id, 'google-1')
  })

  test('relier deux fois le même Google : sans effet, pas d’erreur', async ({ client, assert }) => {
    const user = await verifiedUser()
    const browser = await loggedIn(client)
    await googleRoundTrip(browser, { id: 'google-1', email: 'un@gmail.com' }, LINK_URL)

    const result = await googleRoundTrip(
      browser,
      { id: 'google-1', email: 'un@gmail.com' },
      LINK_URL
    )

    assert.equal(result.status, 'ok')
    assert.lengthOf(await db.from('user_identities').where('user_id', user.id), 1)
  })

  test('email non confirmé par Google : refusé', async ({ client, assert }) => {
    const user = await verifiedUser()
    const browser = await loggedIn(client)

    const result = await googleRoundTrip(
      browser,
      { id: 'google-1', email: 'un@gmail.com', verified: false },
      LINK_URL
    )

    assert.equal(result.code, 'E_GOOGLE_EMAIL_NOT_VERIFIED')
    assert.lengthOf(await db.from('user_identities').where('user_id', user.id), 0)
  })

  test('déconnecté entre le départ et le retour : refusé', async ({ client, assert }) => {
    await verifiedUser()
    const browser = await loggedIn(client)
    const { startGoogle, fakeGoogle, googleCallback } = await import('#tests/helpers/google')
    const { state } = await startGoogle(browser, LINK_URL)
    // Session fermée ailleurs (mot de passe changé…)
    await db.from('users').update({ session_version: 99 })

    fakeGoogle({ id: 'google-1', email: 'un@gmail.com' })
    const result = await googleCallback(browser, `code=c&state=${state}`)

    assert.equal(result.code, 'E_GOOGLE_LOGIN_REQUIRED')
    assert.lengthOf(await db.from('user_identities'), 0)
  })
})

test.group('Google | délier', (group) => {
  isolateEachTest(group)
  group.each.teardown(() => restoreGoogle())

  test('avec un mot de passe : délié', async ({ client, assert }) => {
    const user = await verifiedUser()
    const browser = await loggedIn(client)
    await googleRoundTrip(browser, { id: 'google-1', email: 'un@gmail.com' }, LINK_URL)

    const response = await browser.delete('/api/account/google')

    response.assertStatus(200)
    assert.isFalse(response.body().data.googleLinked)
    assert.lengthOf(await db.from('user_identities').where('user_id', user.id), 0)
  })

  test('sans mot de passe : 422 E_LAST_LOGIN_METHOD', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await googleRoundTrip(browser, { id: 'google-1', email: 'awa@yekola.dev' })
    await browser.fetchCsrfToken()

    const response = await browser.delete('/api/account/google')

    response.assertStatus(422)
    assert.equal(response.body().errors[0].code, 'E_LAST_LOGIN_METHOD')
    const user = await User.findByOrFail('email', 'awa@yekola.dev')
    assert.lengthOf(await db.from('user_identities').where('user_id', user.id), 1)
  })

  test('sans token CSRF : 403', async ({ client }) => {
    await verifiedUser()
    const browser = await loggedIn(client)
    browser.csrfToken = ''

    const response = await browser.delete('/api/account/google')

    response.assertStatus(403)
  })
})
