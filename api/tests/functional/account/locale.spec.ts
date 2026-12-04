import { test } from '@japa/runner'
import User from '#models/user'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login } from '#tests/helpers/auth'

async function reloadUser() {
  return User.findByOrFail('email', 'awa@yekola.dev')
}

test.group('Compte | PUT /api/account/locale', (group) => {
  isolateEachTest(group)

  test('change la langue et renvoie l’utilisateur', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.put('/api/account/locale', { locale: 'en' })
    response.assertStatus(200)
    response.assertBodyContains({ data: { email: 'awa@yekola.dev', locale: 'en' } })

    const user = await reloadUser()

    assert.equal(user.locale, 'en')
    const me = await browser.get('/api/auth/me')
    me.assertBodyContains({ data: { locale: 'en' } })
  })

  test('visiteur → 401', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.put('/api/account/locale', { locale: 'en' })
    response.assertStatus(401)
  })

  test('sans token CSRF → 403, langue inchangée', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.put('/api/account/locale', { locale: 'en' }, { csrfToken: '' })
    response.assertStatus(403)
    const user = await reloadUser()
    assert.equal(user.locale, 'fr')
  })

  test('langue inconnue ou absente → 422', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const unknown = await browser.put('/api/account/locale', { locale: 'de' })
    unknown.assertStatus(422)
    const missing = await browser.put('/api/account/locale', {})
    missing.assertStatus(422)
    const user = await reloadUser()
    assert.equal(user.locale, 'fr')
  })

  test('role envoyé dans le corps est ignoré', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.put('/api/account/locale', { locale: 'en', role: 'admin' })
    response.assertStatus(200)
    const user = await reloadUser()
    assert.equal(user.role, 'user')
  })
})
