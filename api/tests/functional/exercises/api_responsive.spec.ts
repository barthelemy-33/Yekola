import { test } from '@japa/runner'
import { jsSandbox } from '#services/exercises/js_sandbox'
import { isolateEachTest } from '#tests/helpers/auth'
import { BrowserSession } from '#tests/helpers/browser_session'

test.group('Bac à sable JS | l’API reste disponible', (group) => {
  isolateEachTest(group)

  test('une boucle infinie ne bloque pas les autres requêtes', async ({ client, assert }) => {
    const loop = jsSandbox.run('while (true) {}', [
      { label: '', kind: 'js_console_output', lines: [] },
    ])

    // Pendant que la boucle tourne dans un worker, l'API répond normalement
    await new Promise((resolve) => setTimeout(resolve, 100))
    const browser = new BrowserSession(client)
    const start = Date.now()
    const response = await browser.get('/api/csrf-token')
    const duration = Date.now() - start

    response.assertStatus(200)
    assert.isBelow(duration, 500)
    const result = await loop
    assert.equal(result.error?.type, 'timeout')
  })
})
