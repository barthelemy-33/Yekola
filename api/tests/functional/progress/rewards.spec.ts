import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import type User from '#models/user'
import { clock } from '#services/clock'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login } from '#tests/helpers/auth'
import { enrollInDb, findLessonId } from '#tests/helpers/catalogue'
import { enrollByApi, startGuest } from '#tests/helpers/guests'
import { seedQuizCourse, takeQuiz } from '#tests/helpers/quiz'
import { validateLevelInDb } from '#tests/helpers/exercises'

type Client = ConstructorParameters<typeof BrowserSession>[0]

const realNow = clock.now

/** Place l'horloge du serveur (XP, série) à un instant donné. */
function setClock(iso: string) {
  const at = new Date(iso)
  clock.now = () => at
}

/** Élève connecté, inscrit au cours HTML, dans le fuseau donné. */
async function student(client: Client, timezone = 'Africa/Kinshasa', email = 'awa@yekola.dev') {
  const user = await createUser(email)
  await db.from('users').where('id', user.id).update({ timezone })
  await enrollInDb(user, 'html')
  const browser = new BrowserSession(client)
  await login(browser, email)
  return { user, browser }
}

/** Récompenses du QCM joué (dernière réponse). */
async function play(browser: BrowserSession, lessonId: number, wrongCount = 0) {
  const { response } = await takeQuiz(browser, lessonId, wrongCount)
  response.assertStatus(200)
  return response.body().data.result.rewards
}

async function xpTotalOf(user: User) {
  const row = await db.from('users').where('id', user.id).select('xp_total').first()
  return row.xp_total
}

async function xpEventsOf(userId: number) {
  return db
    .from('xp_events')
    .where('user_id', userId)
    .orderBy('id')
    .select('source', 'lesson_id', 'amount', db.raw('earned_on::text as earned_on'))
}

async function activeDaysOf(userId: number) {
  const rows = await db
    .from('activity_days')
    .where('user_id', userId)
    .orderBy('day')
    .select(db.raw('day::text as day'))
  const days: string[] = []
  for (const row of rows) {
    days.push(row.day)
  }
  return days
}

async function meOf(browser: BrowserSession) {
  const response = await browser.get('/api/auth/me')
  response.assertStatus(200)
  return response.body().data
}

test.group('XP | leçons', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedQuizCourse())
  group.each.teardown(() => {
    clock.now = realNow
  })

  test('leçon réussie la 1re fois : 10 XP, +5 si le QCM est parfait', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await student(client)
    const intro = await findLessonId('html', 'introduction')
    const tags = await findLessonId('html', 'les-balises')

    const perfect = await play(browser, intro)
    assert.equal(perfect.xpGained, 15)
    assert.equal(perfect.xpTotal, 15)

    // 4 sur 5 : réussie, sans bonus
    const passed = await play(browser, tags, 1)
    assert.equal(passed.xpGained, 10)
    assert.equal(passed.xpTotal, 25)

    assert.equal(await xpTotalOf(user), 25)
    const events = await xpEventsOf(user.id)
    assert.deepEqual(
      events.map((event) => [event.source, event.lesson_id, event.amount]),
      [
        ['lesson', intro, 15],
        ['lesson', tags, 10],
      ]
    )
    const me = await meOf(browser)
    assert.equal(me.xp, 25)
  })

  test('QCM raté : ni XP, ni jour actif, et pas de récompenses dans le résultat', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await student(client)
    const intro = await findLessonId('html', 'introduction')

    assert.isNull(await play(browser, intro, 2))
    assert.lengthOf(await xpEventsOf(user.id), 0)
    assert.deepEqual(await activeDaysOf(user.id), [])
    const me = await meOf(browser)
    assert.equal(me.xp, 0)
    assert.deepEqual(me.streak, { count: 0, best: 0, doneToday: false, goal: null })

    // Réussie ensuite : les XP de réussite, sans bonus (4 sur 5)
    const passed = await play(browser, intro, 1)
    assert.equal(passed.xpGained, 10)
  })

  test('révision réussie : 2 XP, une seule fois par leçon et par jour', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await student(client)
    const intro = await findLessonId('html', 'introduction')
    setClock('2027-01-10T09:00:00Z')

    const first = await play(browser, intro)
    assert.equal(first.xpGained, 15)
    const revision = await play(browser, intro)
    assert.equal(revision.xpGained, 2)
    const again = await play(browser, intro)
    assert.equal(again.xpGained, 0)
    assert.equal(again.xpTotal, 17)
    // Révision ratée : rien
    assert.isNull(await play(browser, intro, 3))

    setClock('2027-01-11T09:00:00Z')
    const tomorrow = await play(browser, intro)
    assert.equal(tomorrow.xpGained, 2)
    assert.equal(tomorrow.xpTotal, 19)

    assert.equal(await xpTotalOf(user), 19)
    const events = await xpEventsOf(user.id)
    assert.deepEqual(
      events.map((event) => [event.source, event.amount, event.earned_on]),
      [
        ['lesson', 15, '2027-01-10'],
        ['revision', 2, '2027-01-10'],
        ['revision', 2, '2027-01-11'],
      ]
    )
  })

  test('dernière réponse renvoyée (réseau) : mêmes récompenses, pas de XP en plus', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await student(client)
    const intro = await findLessonId('html', 'introduction')
    const { response, answers } = await takeQuiz(browser, intro)
    const first = response.body().data.result.rewards
    assert.equal(first.xpGained, 15)

    const replay = await browser.post(`/api/lessons/${intro}/quiz/answer`, answers.at(-1)!)
    replay.assertStatus(200)
    assert.deepEqual(replay.body().data.result.rewards, first)
    assert.equal(await xpTotalOf(user), 15)
    assert.lengthOf(await xpEventsOf(user.id), 1)
  })

  test('deux QCM finis en même temps : XP justes, le jour ne compte qu’une fois', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await student(client)
    await validateLevelInDb(user.id, 'debutant')
    const intro = await findLessonId('html', 'introduction')
    const five = await findLessonId('html', 'quiz-cinq')

    await Promise.all([takeQuiz(browser, intro), takeQuiz(browser, five)])

    assert.equal(await xpTotalOf(user), 30)
    assert.lengthOf(await activeDaysOf(user.id), 1)
    const me = await meOf(browser)
    assert.equal(me.xp, 30)
    assert.equal(me.streak.count, 1)
  })

  test('invité : ni XP ni série, rien d’écrit pour lui', async ({ client, assert }) => {
    const { browser, guest } = await startGuest(client)
    await enrollByApi(browser, 'html')
    const intro = await findLessonId('html', 'introduction')

    const { response } = await takeQuiz(browser, intro)
    response.assertStatus(200)
    assert.isTrue(response.body().data.result.passed)
    assert.isNull(response.body().data.result.rewards)

    assert.lengthOf(await xpEventsOf(guest.id), 0)
    assert.deepEqual(await activeDaysOf(guest.id), [])
    assert.equal(await xpTotalOf(guest), 0)
    const me = await meOf(browser)
    assert.isNull(me.xp)
    assert.isNull(me.streak)
  })
})

test.group('Série de jours', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedQuizCourse())
  group.each.teardown(() => {
    clock.now = realNow
  })

  test('1 le premier jour, +1 le lendemain, 0 après un jour manqué, puis repart à 1', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await student(client)
    const intro = await findLessonId('html', 'introduction')

    setClock('2027-01-10T09:00:00Z')
    const day1 = await play(browser, intro)
    assert.deepEqual(day1.streak, {
      count: 1,
      best: 1,
      goal: null,
      extended: true,
      goalReached: false,
    })
    // Même jour : la série ne bouge pas
    const sameDay = await play(browser, intro)
    assert.equal(sameDay.streak.count, 1)
    assert.isFalse(sameDay.streak.extended)

    setClock('2027-01-11T20:00:00Z')
    const morning = await meOf(browser)
    assert.include(morning.streak, { count: 1, doneToday: false })
    const day2 = await play(browser, intro)
    assert.include(day2.streak, { count: 2, best: 2, extended: true })
    const evening = await meOf(browser)
    assert.include(evening.streak, { count: 2, best: 2, doneToday: true })

    // Le 12 sans leçon : le 13, la série est cassée (record gardé)
    setClock('2027-01-13T09:00:00Z')
    const broken = await meOf(browser)
    assert.include(broken.streak, { count: 0, best: 2, doneToday: false })
    const restart = await play(browser, intro)
    assert.include(restart.streak, { count: 1, best: 2, extended: true })

    assert.deepEqual(await activeDaysOf(user.id), ['2027-01-10', '2027-01-11', '2027-01-13'])
  })

  test('le jour est celui de l’élève : Kinshasa (UTC+1) et Lubumbashi (UTC+2)', async ({
    client,
    assert,
  }) => {
    const kinshasa = await student(client, 'Africa/Kinshasa', 'awa@yekola.dev')
    const lubumbashi = await student(client, 'Africa/Lubumbashi', 'paul@yekola.dev')
    const intro = await findLessonId('html', 'introduction')

    // 22 h 30 UTC : 23 h 30 à Kinshasa, 0 h 30 le lendemain à Lubumbashi
    setClock('2027-01-10T22:30:00Z')
    await play(kinshasa.browser, intro)
    await play(lubumbashi.browser, intro)
    assert.deepEqual(await activeDaysOf(kinshasa.user.id), ['2027-01-10'])
    assert.deepEqual(await activeDaysOf(lubumbashi.user.id), ['2027-01-11'])
    const [earned] = await xpEventsOf(lubumbashi.user.id)
    assert.equal(earned.earned_on, '2027-01-11')

    // Minuit passé à Kinshasa (23 h 00 UTC) : nouveau jour, la série continue
    setClock('2027-01-10T23:00:00Z')
    const kinshasaNext = await play(kinshasa.browser, intro)
    assert.include(kinshasaNext.streak, { count: 2, extended: true })
    assert.equal(kinshasaNext.xpGained, 2)
    // …mais pas encore à Lubumbashi le jour suivant (il y est toujours le 11)
    const lubumbashiSame = await play(lubumbashi.browser, intro)
    assert.include(lubumbashiSame.streak, { count: 1, extended: false })
  })

  test('objectif de série : atteint le jour exact, puis plus fêté', async ({ client, assert }) => {
    const { user, browser } = await student(client)
    const intro = await findLessonId('html', 'introduction')

    const goal = await browser.put('/api/account/profile', { streakGoal: 7 })
    goal.assertStatus(200)
    assert.equal(goal.body().data.streak.goal, 7)

    // 6 jours de suite jusqu'à hier
    setClock('2027-01-10T09:00:00Z')
    await db
      .from('users')
      .where('id', user.id)
      .update({ streak_count: 6, streak_best: 6, streak_last_day: '2027-01-09' })

    const reached = await play(browser, intro)
    assert.deepEqual(reached.streak, {
      count: 7,
      best: 7,
      goal: 7,
      extended: true,
      goalReached: true,
    })
    const later = await play(browser, intro)
    assert.isFalse(later.streak.goalReached)

    // Le lendemain (8 jours) : objectif dépassé, plus fêté
    setClock('2027-01-11T09:00:00Z')
    const after = await play(browser, intro)
    assert.include(after.streak, { count: 8, goalReached: false })
  })

  test('objectif de série : 7, 14 ou 30 jours, ou aucun', async ({ client, assert }) => {
    const { browser } = await student(client)
    for (const value of [7, 14, 30]) {
      const response = await browser.put('/api/account/profile', { streakGoal: value })
      response.assertStatus(200)
      assert.equal(response.body().data.streak.goal, value)
    }
    for (const value of [0, 5, 31, '7']) {
      const response = await browser.put('/api/account/profile', { streakGoal: value })
      response.assertStatus(422)
      assert.equal(response.body().errors[0].field, 'streakGoal')
    }
    const none = await browser.put('/api/account/profile', { streakGoal: null })
    none.assertStatus(200)
    assert.isNull(none.body().data.streak.goal)
    // Champ absent : inchangé
    await browser.put('/api/account/profile', { streakGoal: 14 })
    const untouched = await browser.put('/api/account/profile', { fullName: 'Awa M.' })
    assert.equal(untouched.body().data.streak.goal, 14)
  })
})

test.group('Fuseau horaire', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedQuizCourse())
  group.each.teardown(() => {
    clock.now = realNow
  })

  test('Kinshasa par défaut ; envoyé à l’inscription et à la création d’un invité', async ({
    client,
    assert,
  }) => {
    const signup = new BrowserSession(client)
    await signup.fetchCsrfToken()
    const created = await signup.post('/api/auth/signup', {
      fullName: 'Awa Mbuyi',
      email: 'awa@yekola.dev',
      password: 'motdepasse123',
      passwordConfirmation: 'motdepasse123',
      timezone: 'Africa/Lubumbashi',
    })
    created.assertStatus(201)
    assert.equal(created.body().data.timezone, 'Africa/Lubumbashi')

    const { guest } = await startGuest(client, { timezone: 'Europe/Paris' })
    assert.equal(guest.timezone, 'Europe/Paris')
    const { guest: plain } = await startGuest(client)
    assert.equal(plain.timezone, 'Africa/Kinshasa')
  })

  test('fuseau inconnu : 422 sur le champ timezone', async ({ client, assert }) => {
    const signup = new BrowserSession(client)
    await signup.fetchCsrfToken()
    const refused = await signup.post('/api/auth/signup', {
      fullName: 'Awa Mbuyi',
      email: 'awa@yekola.dev',
      password: 'motdepasse123',
      passwordConfirmation: 'motdepasse123',
      timezone: 'Mars/Olympus',
    })
    refused.assertStatus(422)
    assert.equal(refused.body().errors[0].field, 'timezone')
    assert.equal(refused.body().errors[0].message, 'Fuseau horaire inconnu.')

    const guest = new BrowserSession(client)
    await guest.fetchCsrfToken()
    const noGuest = await guest.post('/api/guests', { timezone: 'pas un fuseau' })
    noGuest.assertStatus(422)

    const { browser } = await student(client, 'Africa/Kinshasa', 'paul@yekola.dev')
    const profile = await browser.put('/api/account/profile', { timezone: 'Mars/Olympus' })
    profile.assertStatus(422)
  })

  test('un changement par 24 h : le second est ignoré, puis accepté le lendemain', async ({
    client,
    assert,
  }) => {
    const { browser } = await student(client)
    setClock('2027-01-10T09:00:00Z')

    const first = await browser.put('/api/account/profile', { timezone: 'Africa/Lubumbashi' })
    first.assertStatus(200)
    assert.equal(first.body().data.timezone, 'Africa/Lubumbashi')

    setClock('2027-01-11T08:59:00Z')
    const tooSoon = await browser.put('/api/account/profile', { timezone: 'UTC' })
    tooSoon.assertStatus(200)
    assert.equal(tooSoon.body().data.timezone, 'Africa/Lubumbashi')

    setClock('2027-01-11T09:00:00Z')
    const later = await browser.put('/api/account/profile', { timezone: 'UTC' })
    assert.equal(later.body().data.timezone, 'UTC')
  })
})
