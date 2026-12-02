import { test } from '@japa/runner'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, PASSWORD } from '#tests/helpers/auth'

test.group('Auth | connexion et déconnexion', (group) => {
  isolateEachTest(group)

  test('me sans session → 401', async ({ client }) => {
    const browser = new BrowserSession(client)
    const response = await browser.get('/api/auth/me')
    response.assertStatus(401)
  })

  test('mauvais mot de passe → 400', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: 'mauvais',
    })
    response.assertStatus(400)

    const me = await browser.get('/api/auth/me')
    me.assertStatus(401)
  })

  test('bon login → 200 puis me → 200', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post('/api/auth/login', {
      email: 'Awa@Yekola.dev',
      password: PASSWORD,
    })
    response.assertStatus(200)
    response.assertBodyContains({ data: { email: 'awa@yekola.dev' } })

    const me = await browser.get('/api/auth/me')
    me.assertStatus(200)
  })

  test('logout → 204 puis me → 401', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    await browser.post('/api/auth/login', { email: 'awa@yekola.dev', password: PASSWORD })

    const logout = await browser.post('/api/auth/logout')
    logout.assertStatus(204)

    const me = await browser.get('/api/auth/me')
    me.assertStatus(401)
  })

  test('logout sans être connecté → 401', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post('/api/auth/logout')
    response.assertStatus(401)
  })
})
