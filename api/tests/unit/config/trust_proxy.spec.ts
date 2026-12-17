import { test } from '@japa/runner'
import { trustLoopback } from '#services/proxy'
import { http } from '#config/app'

test.group('Config | proxy de confiance', () => {
  test('seule la machine elle-même (Caddy) est un proxy de confiance', ({ assert }) => {
    for (const address of ['127.0.0.1', '::1', '::ffff:127.0.0.1']) {
      assert.isTrue(trustLoopback(address), address)
    }
    for (const address of [
      '203.0.113.5',
      '10.0.0.2',
      '192.168.1.1',
      '127.0.0.2',
      '',
      'localhost',
    ]) {
      assert.isFalse(trustLoopback(address), address)
    }
  })

  test('la config du serveur utilise cette règle', ({ assert }) => {
    assert.strictEqual(http.trustProxy, trustLoopback)
  })
})
