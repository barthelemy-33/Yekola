import { test } from '@japa/runner'
import { BrowserSession, REMEMBER_COOKIE, SESSION_COOKIE } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login, PASSWORD } from '#tests/helpers/auth'
import { seedCatalogue } from '#tests/helpers/catalogue'

test.group('Sécurité | en-têtes', (group) => {
  isolateEachTest(group)

  test('chaque réponse porte les en-têtes de sécurité', async ({ client, assert }) => {
    const browser = new BrowserSession(client)

    const response = await browser.get('/api/courses')

    assert.equal(
      response.header('content-security-policy'),
      "default-src 'none';frame-ancestors 'none'"
    )
    assert.equal(response.header('x-frame-options'), 'DENY')
    assert.equal(response.header('x-content-type-options'), 'nosniff')
    assert.include(response.header('strict-transport-security')!, 'max-age=15552000')
    assert.equal(response.header('referrer-policy'), 'no-referrer')
  })

  test('no-store sur le compte, la connexion, l’admin et le token CSRF seulement', async ({
    client,
    assert,
  }) => {
    await seedCatalogue()
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const csrf = await browser.get('/api/csrf-token')
    const me = await browser.get('/api/auth/me')
    const onboarding = await browser.get('/api/onboarding')
    const admin = await browser.get('/api/admin/stats')
    const courses = await browser.get('/api/courses')

    assert.equal(csrf.header('cache-control'), 'no-store')
    assert.equal(me.header('cache-control'), 'no-store')
    assert.equal(admin.header('cache-control'), 'no-store')
    assert.notEqual(courses.header('cache-control'), 'no-store')
    assert.notEqual(onboarding.header('cache-control'), 'no-store')
  })

  test('CORS désactivé : un autre site ne reçoit aucune autorisation', async ({
    client,
    assert,
  }) => {
    const simple = await client.get('/api/courses').header('Origin', 'https://pirate.example')
    const preflight = await client
      .options('/api/auth/login')
      .header('Origin', 'https://pirate.example')
      .header('Access-Control-Request-Method', 'POST')

    assert.notExists(simple.header('access-control-allow-origin'))
    assert.notExists(simple.header('access-control-allow-credentials'))
    assert.notExists(preflight.header('access-control-allow-origin'))
  })
})

test.group('Sécurité | cookies', (group) => {
  isolateEachTest(group)

  test('cookie de session : HttpOnly, SameSite=Lax, Path=/, sans Domain', async ({
    client,
    assert,
  }) => {
    const browser = new BrowserSession(client)

    const response = await browser.get('/api/csrf-token')

    const cookie = response.cookie(SESSION_COOKIE)
    assert.exists(cookie)
    assert.isTrue(cookie!.httpOnly)
    assert.equal(cookie!.sameSite?.toLowerCase(), 'lax')
    assert.equal(cookie!.path, '/')
    assert.notExists(cookie!.domain)
  })

  test('cookie « se souvenir de moi » : mêmes protections, effacé à la déconnexion', async ({
    client,
    assert,
  }) => {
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
    assert.isTrue(cookie!.httpOnly)
    assert.equal(cookie!.sameSite?.toLowerCase(), 'lax')
    assert.equal(cookie!.path, '/')
    assert.notExists(cookie!.domain)

    await browser.post('/api/auth/logout')
    assert.isFalse(browser.hasCookie(REMEMBER_COOKIE))
  })

  test('pas de cookie XSRF-TOKEN : le token passe par /api/csrf-token', async ({
    client,
    assert,
  }) => {
    await createUser()
    const browser = new BrowserSession(client)

    await login(browser)

    assert.isFalse(browser.hasCookie('XSRF-TOKEN'))
  })

  test('nouvel identifiant de session à la connexion (fixation de session)', async ({
    client,
    assert,
  }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    const before = browser.cookieValue(SESSION_COOKIE)

    await browser.post('/api/auth/login', { email: 'awa@yekola.dev', password: PASSWORD })

    const after = browser.cookieValue(SESSION_COOKIE)
    assert.exists(before)
    assert.exists(after)
    assert.notEqual(after, before)
  })
})
