import { test } from '@japa/runner'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, PASSWORD } from '#tests/helpers/auth'

async function failLogin(browser: BrowserSession, email = 'awa@yekola.dev') {
  return browser.post('/api/auth/login', { email, password: 'mauvais' })
}

test.group('Auth | rate limiting', (group) => {
  isolateEachTest(group)

  test('limite par IP : la 31e requête de signup dans la minute → 429', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    for (let i = 1; i <= 30; i++) {
      const response = await browser.post('/api/auth/signup', {})
      response.assertStatus(422)
    }

    const blocked = await browser.post('/api/auth/signup', {})
    blocked.assertStatus(429)
    blocked.assertHeader('retry-after')
  })

  test('login et signup ont chacun leur compteur par IP', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    for (let i = 1; i <= 30; i++) {
      await browser.post('/api/auth/signup', {})
    }

    const login = await browser.post('/api/auth/login', { email: 'x@yekola.dev', password: 'x' })
    login.assertStatus(400)
  })

  test('IP + email : 5 échecs puis 429 JSON, même avec le bon mot de passe', async ({
    client,
    assert,
  }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    for (let i = 1; i <= 5; i++) {
      const response = await failLogin(browser)
      response.assertStatus(400)
    }

    const blocked = await browser.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: PASSWORD,
    })
    blocked.assertStatus(429)
    blocked.assertBodyContains({ errors: [{ code: 'E_TOO_MANY_REQUESTS' }] })
    assert.isAbove(blocked.body().errors[0].retryAfter, 800)
    assert.equal(blocked.header('retry-after'), String(blocked.body().errors[0].retryAfter))
  })

  test('un login réussi remet le compteur à zéro', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    for (let i = 1; i <= 4; i++) {
      await failLogin(browser)
    }
    const success = await browser.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: PASSWORD,
    })
    success.assertStatus(200)
    await browser.post('/api/auth/logout')
    await browser.fetchCsrfToken()

    for (let i = 1; i <= 4; i++) {
      const response = await failLogin(browser)
      response.assertStatus(400)
    }
  })

  test("le blocage d'un email ne touche pas les autres comptes", async ({ client }) => {
    await createUser()
    await createUser('bob@yekola.dev')
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    for (let i = 1; i <= 5; i++) {
      await failLogin(browser)
    }

    const other = await browser.post('/api/auth/login', {
      email: 'bob@yekola.dev',
      password: PASSWORD,
    })
    other.assertStatus(200)
  })

  test('email seul : 20 échecs depuis plusieurs IP puis 429', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    // 5 IP x 4 échecs : la limite IP + email (5) n'est jamais atteinte
    for (let ipIndex = 1; ipIndex <= 5; ipIndex++) {
      for (let i = 1; i <= 4; i++) {
        const response = await browser.post(
          '/api/auth/login',
          { email: 'awa@yekola.dev', password: 'mauvais' },
          { ip: `10.0.0.${ipIndex}` }
        )
        response.assertStatus(400)
      }
    }

    const blocked = await browser.post(
      '/api/auth/login',
      { email: 'awa@yekola.dev', password: PASSWORD },
      { ip: '10.0.0.99' }
    )
    blocked.assertStatus(429)
  })
})
