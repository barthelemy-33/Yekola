import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import { clock } from '#services/clock'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login, signupPayload } from '#tests/helpers/auth'
import { enrollInDb, findLessonId, seedCatalogue } from '#tests/helpers/catalogue'
import { enrollByApi, startGuest } from '#tests/helpers/guests'
import { takeQuiz } from '#tests/helpers/quiz'
import { googleRoundTrip, restoreGoogle } from '#tests/helpers/google'

type Client = ConstructorParameters<typeof BrowserSession>[0]

const realNow = clock.now

/** Invité inscrit au cours HTML, qui a joué ces QCM (fautes par QCM). */
async function guestWho(client: Client, quizzes: { lesson: string; wrong: number }[]) {
  const { browser, guest } = await startGuest(client)
  await enrollByApi(browser, 'html')
  for (const quiz of quizzes) {
    const { response } = await takeQuiz(
      browser,
      await findLessonId('html', quiz.lesson),
      quiz.wrong
    )
    response.assertStatus(200)
  }
  return { browser, guest }
}

async function xpEventsOf(userId: number) {
  return db
    .from('xp_events')
    .where('user_id', userId)
    .orderBy('id')
    .select('source', 'lesson_id', 'amount')
}

async function activeDaysOf(userId: number) {
  const rows = await db.from('activity_days').where('user_id', userId)
  return rows.length
}

/** Les essais de QCM de l'invité, déplacés d'un jour en arrière. */
async function moveAttemptsToYesterday(guestId: number) {
  const yesterday = DateTime.now().minus({ days: 1 }).toJSDate()
  await db
    .from('quiz_attempts')
    .where('user_id', guestId)
    .update({ started_at: yesterday, finished_at: yesterday })
}

test.group('XP | invité qui crée son compte', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedCatalogue())
  group.each.teardown(() => {
    clock.now = realNow
  })

  test('ses leçons d’essai rapportent leurs XP, et aujourd’hui compte', async ({
    client,
    assert,
  }) => {
    const { browser, guest } = await guestWho(client, [
      { lesson: 'introduction', wrong: 0 },
      { lesson: 'les-balises', wrong: 1 },
    ])

    const signup = await browser.post('/api/auth/signup', signupPayload())
    signup.assertStatus(201)
    const data = signup.body().data
    assert.equal(data.id, guest.id)
    assert.equal(data.xp, 25)
    assert.deepEqual(data.streak, { count: 1, best: 1, doneToday: true, goal: null })

    const intro = await findLessonId('html', 'introduction')
    const tags = await findLessonId('html', 'les-balises')
    assert.deepEqual(await xpEventsOf(guest.id), [
      { source: 'lesson', lesson_id: intro, amount: 15 },
      { source: 'lesson', lesson_id: tags, amount: 10 },
    ])
    assert.equal(await activeDaysOf(guest.id), 1)
  })

  test('leçon d’essai réussie hier : ses XP oui, la série non', async ({ client, assert }) => {
    const { browser, guest } = await guestWho(client, [{ lesson: 'introduction', wrong: 0 }])
    await moveAttemptsToYesterday(guest.id)

    const signup = await browser.post('/api/auth/signup', signupPayload())
    signup.assertStatus(201)
    assert.equal(signup.body().data.xp, 15)
    assert.include(signup.body().data.streak, { count: 0, best: 0, doneToday: false })
    assert.equal(await activeDaysOf(guest.id), 0)
  })

  test('raté, puis réussi à 80 %, puis révisé : les XP de l’essai qui valide seulement', async ({
    client,
    assert,
  }) => {
    const { browser } = await guestWho(client, [
      { lesson: 'introduction', wrong: 3 },
      { lesson: 'introduction', wrong: 1 },
      { lesson: 'introduction', wrong: 0 },
    ])
    const signup = await browser.post('/api/auth/signup', signupPayload())
    signup.assertStatus(201)
    assert.equal(signup.body().data.xp, 10)
  })

  test('aucune leçon réussie : 0 XP, pas de série', async ({ client, assert }) => {
    const { browser, guest } = await guestWho(client, [{ lesson: 'introduction', wrong: 3 }])
    const signup = await browser.post('/api/auth/signup', signupPayload())
    signup.assertStatus(201)
    assert.equal(signup.body().data.xp, 0)
    assert.equal(signup.body().data.streak.count, 0)
    assert.lengthOf(await xpEventsOf(guest.id), 0)
  })

  test('fuseau envoyé à l’inscription : appliqué avant de compter le jour', async ({
    client,
    assert,
  }) => {
    // 22 h 30 UTC : 23 h 30 le 10 à Kinshasa (fuseau de l'invité), 0 h 30 le 11 à Lubumbashi
    clock.now = () => new Date('2027-01-10T22:30:00Z')
    const { browser, guest } = await guestWho(client, [{ lesson: 'introduction', wrong: 0 }])
    await db
      .from('quiz_attempts')
      .where('user_id', guest.id)
      .update({ finished_at: new Date('2027-01-10T22:20:00Z') })

    const signup = await browser.post(
      '/api/auth/signup',
      signupPayload({ timezone: 'Africa/Lubumbashi' })
    )
    signup.assertStatus(201)
    assert.equal(signup.body().data.timezone, 'Africa/Lubumbashi')
    const day = await db
      .from('activity_days')
      .where('user_id', guest.id)
      .select(db.raw('day::text as day'))
      .first()
    assert.equal(day.day, '2027-01-11')
  })
})

test.group('XP | invité qui se connecte à son compte (fusion)', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedCatalogue())

  /** Compte existant, inscrit à HTML, qui a déjà réussi l'introduction (15 XP). */
  async function accountWithIntro(client: Client) {
    const account = await createUser('paul@yekola.dev')
    await enrollInDb(account, 'html')
    const browser = new BrowserSession(client)
    await login(browser, 'paul@yekola.dev')
    const { response } = await takeQuiz(browser, await findLessonId('html', 'introduction'))
    response.assertStatus(200)
    return account
  }

  test('leçon déjà réussie par le compte : ses XP ne comptent pas deux fois', async ({
    client,
    assert,
  }) => {
    const account = await accountWithIntro(client)
    // L'invité réussit la même leçon, parfaite, puis une nouvelle
    const { browser } = await guestWho(client, [
      { lesson: 'introduction', wrong: 0 },
      { lesson: 'les-balises', wrong: 0 },
    ])

    const response = await login(browser, 'paul@yekola.dev')
    assert.equal(response.body().data.id, account.id)
    // 15 (introduction, déjà à lui) + 15 (les-balises, nouvelle) : pas 45
    assert.equal(response.body().data.xp, 30)

    const intro = await findLessonId('html', 'introduction')
    const tags = await findLessonId('html', 'les-balises')
    assert.deepEqual(await xpEventsOf(account.id), [
      { source: 'lesson', lesson_id: intro, amount: 15 },
      { source: 'lesson', lesson_id: tags, amount: 15 },
    ])
    // Déjà actif aujourd'hui : la série reste à 1
    assert.include(response.body().data.streak, { count: 1, doneToday: true })
  })

  test('seule leçon d’essai déjà réussie par le compte : aucun XP gagné', async ({
    client,
    assert,
  }) => {
    await accountWithIntro(client)
    const { browser } = await guestWho(client, [{ lesson: 'introduction', wrong: 0 }])
    const response = await login(browser, 'paul@yekola.dev')
    assert.equal(response.body().data.xp, 15)
  })

  test('série du compte : elle continue si l’invité a réussi une leçon aujourd’hui', async ({
    client,
    assert,
  }) => {
    const account = await createUser('paul@yekola.dev')
    const yesterday = DateTime.now().setZone('Africa/Kinshasa').minus({ days: 1 }).toISODate()
    await db
      .from('users')
      .where('id', account.id)
      .update({ streak_count: 3, streak_best: 5, streak_last_day: yesterday, xp_total: 40 })

    const { browser } = await guestWho(client, [{ lesson: 'introduction', wrong: 1 }])
    const response = await login(browser, 'paul@yekola.dev')
    assert.equal(response.body().data.xp, 50)
    assert.deepEqual(response.body().data.streak, {
      count: 4,
      best: 5,
      doneToday: true,
      goal: null,
    })
  })

  test('leçon d’essai d’hier : XP crédités, la série du compte ne bouge pas', async ({
    client,
    assert,
  }) => {
    const account = await createUser('paul@yekola.dev')
    const { browser, guest } = await guestWho(client, [{ lesson: 'introduction', wrong: 0 }])
    await moveAttemptsToYesterday(guest.id)

    const response = await login(browser, 'paul@yekola.dev')
    assert.equal(response.body().data.xp, 15)
    assert.equal(response.body().data.streak.count, 0)
    assert.equal(await activeDaysOf(account.id), 0)
  })
})

test.group('Fuseau de l’appareil à la connexion', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedCatalogue())
  group.each.teardown(() => {
    clock.now = realNow
    restoreGoogle()
  })

  async function timezoneOf(userId: number) {
    const row = await db.from('users').where('id', userId).select('timezone').first()
    return row.timezone
  }

  test('connexion : fuseau appliqué ; inconnu : 422', async ({ client, assert }) => {
    const account = await createUser('paul@yekola.dev')
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    const refused = await browser.post('/api/auth/login', {
      email: 'paul@yekola.dev',
      password: 'motdepasse123',
      timezone: 'Mars/Olympus',
    })
    refused.assertStatus(422)
    assert.equal(refused.body().errors[0].field, 'timezone')

    const response = await browser.post('/api/auth/login', {
      email: 'paul@yekola.dev',
      password: 'motdepasse123',
      timezone: 'Africa/Lubumbashi',
    })
    response.assertStatus(200)
    assert.equal(response.body().data.timezone, 'Africa/Lubumbashi')
    assert.equal(await timezoneOf(account.id), 'Africa/Lubumbashi')
  })

  test('connexion d’un invité : fuseau appliqué avant la fusion (jour de la leçon)', async ({
    client,
    assert,
  }) => {
    const account = await createUser('paul@yekola.dev')
    // 22 h 30 UTC : 23 h 30 le 10 à Kinshasa, 0 h 30 le 11 à Lubumbashi
    clock.now = () => new Date('2027-01-10T22:30:00Z')
    const { browser, guest } = await guestWho(client, [{ lesson: 'introduction', wrong: 0 }])
    await db
      .from('quiz_attempts')
      .where('user_id', guest.id)
      .update({ finished_at: new Date('2027-01-10T22:20:00Z') })

    const response = await browser.post('/api/auth/login', {
      email: 'paul@yekola.dev',
      password: 'motdepasse123',
      timezone: 'Africa/Lubumbashi',
    })
    response.assertStatus(200)
    const day = await db
      .from('activity_days')
      .where('user_id', account.id)
      .select(db.raw('day::text as day'))
      .first()
    assert.equal(day.day, '2027-01-11')
    assert.equal(response.body().data.xp, 15)
  })

  test('Google : fuseau passé au départ (?tz=), pour la fusion comme pour un nouveau compte', async ({
    client,
    assert,
  }) => {
    const account = await createUser('paul@yekola.dev')
    const { browser } = await guestWho(client, [{ lesson: 'introduction', wrong: 0 }])
    const merged = await googleRoundTrip(
      browser,
      { id: 'google-sub-paul', email: 'paul@yekola.dev', name: 'Paul' },
      '/api/auth/google/redirect?tz=Africa/Lubumbashi'
    )
    assert.equal(merged.status, 'ok')
    assert.equal(await timezoneOf(account.id), 'Africa/Lubumbashi')
    const row = await db.from('users').where('id', account.id).select('xp_total').first()
    assert.equal(row.xp_total, 15)

    const visitor = new BrowserSession(client)
    const created = await googleRoundTrip(
      visitor,
      { id: 'google-sub-awa', email: 'awa@yekola.dev', name: 'Awa' },
      '/api/auth/google/redirect?tz=Europe/Paris'
    )
    assert.equal(created.status, 'ok')
    const awa = await db.from('users').where('email', 'awa@yekola.dev').first()
    assert.equal(awa.timezone, 'Europe/Paris')
  })
})
