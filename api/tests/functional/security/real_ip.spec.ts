import { test } from '@japa/runner'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest } from '#tests/helpers/auth'

/**
 * Derrière Caddy (même machine), l'adresse de l'élève arrive dans
 * X-Forwarded-For (config/app.ts, `trustProxy`). Les requêtes des tests
 * viennent de 127.0.0.1, comme celles de Caddy : les limites anti-abus
 * comptent alors par élève, et un élève bloqué ne bloque pas les autres.
 * (Envoyé par une autre machine, l'en-tête est ignoré : voir
 * tests/unit/config/trust_proxy.spec.ts.)
 */
test.group('Sécurité | vraie adresse IP derrière le proxy', (group) => {
  isolateEachTest(group)

  test('une adresse bloquée ne bloque pas les autres', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    const wrong = { email: 'awa@yekola.dev', password: 'mauvais' }

    for (let i = 1; i <= 5; i++) {
      const response = await browser.post('/api/auth/login', wrong, { ip: '203.0.113.5' })
      response.assertStatus(400)
    }
    const blocked = await browser.post('/api/auth/login', wrong, { ip: '203.0.113.5' })
    blocked.assertStatus(429)

    const other = await browser.post('/api/auth/login', wrong, { ip: '198.51.100.7' })
    other.assertStatus(400)
  })
})
