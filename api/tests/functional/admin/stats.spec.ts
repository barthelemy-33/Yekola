import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createAdmin, createUser, isolateEachTest, login } from '#tests/helpers/auth'

/**
 * Déplace la date d'inscription d'un utilisateur dans le passé.
 */
async function signedUpDaysAgo(email: string, days: number) {
  await db
    .from('users')
    .where('email', email)
    .update({ created_at: db.raw(`now() - interval '${days} days'`) })
}

test.group('Admin | statistiques', (group) => {
  isolateEachTest(group)

  test('non connecté → 401', async ({ client }) => {
    const browser = new BrowserSession(client)
    const response = await browser.get('/api/admin/stats')
    response.assertStatus(401)
  })

  test('connecté mais pas admin → 403', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.get('/api/admin/stats')
    response.assertStatus(403)
    response.assertBodyContains({ errors: [{ code: 'E_FORBIDDEN' }] })
  })

  test('admin → 200 avec les bons chiffres', async ({ client, assert }) => {
    await createAdmin()
    await createUser('today@yekola.dev')
    await createUser('tendays@yekola.dev')
    await createUser('old@yekola.dev')
    await signedUpDaysAgo('tendays@yekola.dev', 10)
    await signedUpDaysAgo('old@yekola.dev', 40)
    await db
      .from('users')
      .where('email', 'today@yekola.dev')
      .update({ onboarding_completed_at: db.raw('now()') })

    const browser = new BrowserSession(client)
    await login(browser, 'admin@yekola.dev')

    const response = await browser.get('/api/admin/stats')
    response.assertStatus(200)
    response.assertBody({
      data: {
        users: { total: 4, newLast7Days: 2, newLast30Days: 3, onboardingCompleted: 1 },
        signupsPerDay: response.body().data.signupsPerDay,
      },
    })

    const perDay = response.body().data.signupsPerDay
    assert.lengthOf(perDay, 30)
    assert.equal(perDay[29].count, 2, "aujourd'hui : l'admin et today@")
    assert.equal(perDay[19].count, 1, 'il y a 10 jours : tendays@')

    let sum = 0
    for (const day of perDay) {
      sum += day.count
    }
    assert.equal(sum, 3, 'old@ (40 jours) est hors de la fenêtre de 30 jours')
  })

  test('aucune donnée personnelle : ni email, ni nom, ni identifiant', async ({
    client,
    assert,
  }) => {
    await createAdmin()
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser, 'admin@yekola.dev')

    const response = await browser.get('/api/admin/stats')
    response.assertStatus(200)

    const raw = JSON.stringify(response.body())
    assert.notInclude(raw, '@')
    assert.notInclude(raw, 'Awa')
    assert.notInclude(raw, 'Mbuyi')

    // Seules les clés prévues sont présentes
    assert.deepEqual(Object.keys(response.body().data), ['users', 'signupsPerDay'])
    assert.deepEqual(Object.keys(response.body().data.users), [
      'total',
      'newLast7Days',
      'newLast30Days',
      'onboardingCompleted',
    ])
    for (const day of response.body().data.signupsPerDay) {
      assert.deepEqual(Object.keys(day), ['date', 'count'])
    }
  })
})
