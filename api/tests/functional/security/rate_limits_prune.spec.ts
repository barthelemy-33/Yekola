import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import { isolateEachTest } from '#tests/helpers/auth'
import { pruneRateLimits } from '#services/rate_limits'
import RateLimitsPruneCommand from '#commands/rate_limits_prune'

/** Clés restantes, triées. */
async function keys() {
  const rows = await db.from('rate_limits').select('key').orderBy('key')
  const list: string[] = []
  for (const row of rows) {
    list.push(row.key)
  }
  return list
}

test.group('Limites anti-abus | nettoyage de rate_limits', (group) => {
  isolateEachTest(group)

  test('efface les lignes expirées, garde celles encore valables', async ({ assert }) => {
    const now = 1_800_000_000_000
    await db.table('rate_limits').multiInsert([
      { key: 'login_ip_203.0.113.5', points: 3, expire: now - 1 },
      { key: 'login_ip_198.51.100.7', points: 1, expire: now - 86_400_000 },
      { key: 'login_ip_192.0.2.9', points: 2, expire: now + 60_000 },
      { key: 'sans_expiration', points: 1, expire: null },
    ])

    const deleted = await pruneRateLimits(now)

    assert.equal(deleted, 2)
    assert.deepEqual(await keys(), ['login_ip_192.0.2.9', 'sans_expiration'])
    // Rien de plus à effacer au second passage
    assert.equal(await pruneRateLimits(now), 0)
  })

  test('une vraie limite de l’app : effacée une fois sa durée passée', async ({ assert }) => {
    const store = limiter.use('database', { requests: 5, duration: '1 min' })
    await store.consume('203.0.113.5')
    assert.lengthOf(await keys(), 1)

    assert.equal(await pruneRateLimits(Date.now()), 0)
    assert.equal(await pruneRateLimits(Date.now() + 2 * 60_000), 1)
    assert.lengthOf(await keys(), 0)
  })

  test('commande rate_limits:prune', async ({ assert }) => {
    await db.table('rate_limits').insert({ key: 'vieux', points: 1, expire: Date.now() - 1000 })
    const ace = await testUtils.app.container.make('ace')
    ace.ui.switchMode('raw')
    const command = await ace.create(RateLimitsPruneCommand, [])
    await command.exec()
    command.assertSucceeded()
    assert.isTrue(command.logger.getLogs().some((log) => log.message.includes('1 ligne(s)')))
    assert.lengthOf(await keys(), 0)
  })
})
