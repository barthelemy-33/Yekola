import { test } from '@japa/runner'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, PASSWORD, signupPayload } from '#tests/helpers/auth'

test.group('Auth | CSRF', (group) => {
  isolateEachTest(group)

  test('GET /api/csrf-token renvoie un token', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    const response = await browser.get('/api/csrf-token')

    response.assertStatus(200)
    assert.isString(response.body().token)
    assert.isAbove(response.body().token.length, 10)
  })

  test('POST sans token CSRF → 403 JSON', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post('/api/auth/signup', signupPayload(), { csrfToken: '' })

    response.assertStatus(403)
    response.assertBodyContains({ errors: [{ code: 'E_BAD_CSRF_TOKEN' }] })
  })

  test('POST avec un faux token → 403, et la session reste ouverte', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    await browser.post('/api/auth/login', { email: 'awa@yekola.dev', password: PASSWORD })

    const logout = await browser.post('/api/auth/logout', {}, { csrfToken: 'fauxtoken' })
    logout.assertStatus(403)
    logout.assertBodyContains({ errors: [{ code: 'E_BAD_CSRF_TOKEN' }] })

    const me = await browser.get('/api/auth/me')
    me.assertStatus(200)
  })
})
