import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { BrowserSession, REMEMBER_COOKIE, SESSION_COOKIE } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, PASSWORD, signupPayload } from '#tests/helpers/auth'

async function countRememberTokens() {
  const rows = await db.from('remember_me_tokens').count('* as total')
  return Number(rows[0].total)
}

test.group('Auth | se souvenir de moi', (group) => {
  isolateEachTest(group)

  test('sans rememberMe : pas de cookie ni de token', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    await browser.post('/api/auth/login', { email: 'awa@yekola.dev', password: PASSWORD })

    assert.isFalse(browser.hasCookie(REMEMBER_COOKIE))
    assert.equal(await countRememberTokens(), 0)
  })

  test('inscription : décoché par défaut', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    await browser.post('/api/auth/signup', signupPayload())

    assert.isFalse(browser.hasCookie(REMEMBER_COOKIE))
  })

  test('avec rememberMe : cookie de 30 jours et token en base', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: PASSWORD,
      rememberMe: true,
    })

    const cookie = response.cookie(REMEMBER_COOKIE)
    assert.exists(cookie)
    assert.equal(cookie!.maxAge, 30 * 24 * 60 * 60)
    assert.isTrue(cookie!.httpOnly)
    assert.equal(await countRememberTokens(), 1)
  })

  test('session expirée : reconnexion automatique grâce au cookie', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    await browser.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: PASSWORD,
      rememberMe: true,
    })

    browser.forgetCookie(SESSION_COOKIE)

    const me = await browser.get('/api/auth/me')
    me.assertStatus(200)
    me.assertBodyContains({ data: { email: 'awa@yekola.dev' } })
  })

  test('logout : token supprimé de la base et cookie effacé', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    await browser.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: PASSWORD,
      rememberMe: true,
    })

    const logout = await browser.post('/api/auth/logout')
    logout.assertStatus(204)

    assert.equal(await countRememberTokens(), 0)
    assert.isFalse(browser.hasCookie(REMEMBER_COOKIE))
  })
})
