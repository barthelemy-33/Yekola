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
    response.assertBodyContains({
      data: {
        users: { total: 4, newLast7Days: 2, newLast30Days: 3, onboardingCompleted: 1 },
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
    assert.deepEqual(Object.keys(response.body().data), [
      'users',
      'signupsPerDay',
      'signupsPerWeek',
      'guests',
      'courses',
      'dropOffs',
      'failedQuizzes',
      'missedQuestions',
      'rankingMinAttempts',
      'onboarding',
    ])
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

  test('répartition des réponses d’onboarding, « non répondu » compté à part', async ({
    client,
    assert,
  }) => {
    await createAdmin()
    await createUser('a@yekola.dev')
    await createUser('b@yekola.dev')
    await createUser('c@yekola.dev')
    await db.from('users').where('email', 'a@yekola.dev').update({
      onboarding_goal: 'trouver_emploi',
      onboarding_daily_minutes: 10,
      onboarding_source: 'whatsapp',
    })
    await db.from('users').where('email', 'b@yekola.dev').update({
      onboarding_goal: 'trouver_emploi',
      onboarding_daily_minutes: 30,
      onboarding_source: 'telegram',
    })
    await db.from('users').where('email', 'c@yekola.dev').update({ onboarding_goal: 'etudes' })

    const browser = new BrowserSession(client)
    await login(browser, 'admin@yekola.dev')
    const response = await browser.get('/api/admin/stats')
    response.assertStatus(200)

    const onboarding = response.body().data.onboarding
    assert.deepEqual(onboarding.goal, {
      counts: {
        trouver_emploi: 2,
        changer_de_metier: 0,
        freelance: 0,
        creer_projet: 0,
        etudes: 1,
        curiosite: 0,
      },
      notAnswered: 1,
    })
    assert.deepEqual(onboarding.dailyMinutes, {
      counts: { 5: 0, 10: 1, 15: 0, 30: 1 },
      notAnswered: 2,
    })
    assert.equal(onboarding.source.counts.whatsapp, 1)
    assert.equal(onboarding.source.counts.telegram, 1)
    assert.equal(onboarding.source.notAnswered, 2)
    assert.equal(onboarding.experience.notAnswered, 4, 'personne n’a répondu')

    // Le total de chaque question est toujours le nombre d’utilisateurs
    for (const question of Object.keys(onboarding)) {
      let total = onboarding[question].notAnswered
      for (const value of Object.keys(onboarding[question].counts)) {
        total += onboarding[question].counts[value]
      }
      assert.equal(total, 4, question)
    }
  })
})
