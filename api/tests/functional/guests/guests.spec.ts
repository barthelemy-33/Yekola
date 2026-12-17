import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import { DateTime } from 'luxon'
import User from '#models/user'
import { BrowserSession, REMEMBER_COOKIE } from '#tests/helpers/browser_session'
import { createAdmin, createUser, isolateEachTest, login } from '#tests/helpers/auth'
import { findLessonId, seedCatalogue } from '#tests/helpers/catalogue'
import { enrollByApi, expectStatus, startGuest } from '#tests/helpers/guests'
import { takeQuiz } from '#tests/helpers/quiz'
import { GUEST_LESSON_LIMIT, pruneGuests } from '#services/guests'
import GuestsPruneCommand from '#commands/guests_prune'

/** Leçons d'essai restantes, d'après GET /api/auth/me (comme le front). */
async function lessonsLeft(browser: BrowserSession) {
  const me = await expectStatus(browser.get('/api/auth/me'), 200)
  return me.body().data.guestLessonsLeft
}

async function progressRows(userId: number) {
  return db.from('user_progress').where('user_id', userId).whereNotNull('lesson_id')
}

test.group('Invités | création', (group) => {
  isolateEachTest(group)

  test('« Continuer sur le navigateur » : invité sans nom ni email, session gardée', async ({
    client,
    assert,
  }) => {
    const { browser, guest, response } = await startGuest(client, { locale: 'en' })

    const data = response.body().data
    assert.isTrue(data.isGuest)
    assert.isNull(data.email)
    assert.isNull(data.fullName)
    assert.equal(data.locale, 'en')
    assert.equal(data.role, 'user')
    assert.isNull(data.onboardingCompletedAt)
    // 2 leçons d'essai, rien d'ouvert encore
    assert.strictEqual(data.guestLessonsLeft, 2)

    assert.isTrue(guest.isGuest)
    assert.isNull(guest.password)
    assert.isNotNull(guest.guestStartedAt)
    assert.isNotNull(guest.lastActiveAt)
    // « Se souvenir de moi » : l'invité garde sa progression sur cet appareil
    assert.isTrue(browser.hasCookie(REMEMBER_COOKIE))

    const me = await browser.get('/api/auth/me')
    me.assertStatus(200)
    assert.equal(me.body().data.id, guest.id)
    assert.isTrue(me.body().data.isGuest)
  })

  test('langue : français par défaut ; langue inconnue refusée ; autres champs ignorés', async ({
    client,
    assert,
  }) => {
    const { guest } = await startGuest(client, { role: 'admin', email: 'pirate@yekola.dev' })
    assert.equal(guest.locale, 'fr')
    assert.equal(guest.role, 'user')
    assert.isNull(guest.email)

    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    const refused = await browser.post('/api/guests', { locale: 'ln' })
    refused.assertStatus(422)
  })

  test('deuxième toucher (déjà invité) : le même invité, pas de nouvelle ligne', async ({
    client,
    assert,
  }) => {
    const { browser, guest } = await startGuest(client)
    const again = await browser.post('/api/guests')
    again.assertStatus(200)
    assert.equal(again.body().data.id, guest.id)
    assert.lengthOf(await db.from('users').where('is_guest', true), 1)
  })

  test('vrai compte connecté : 409 E_ALREADY_LOGGED_IN, aucun invité créé', async ({
    client,
    assert,
  }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)
    const response = await browser.post('/api/guests')
    response.assertStatus(409)
    response.assertBodyContains({ errors: [{ code: 'E_ALREADY_LOGGED_IN' }] })
    assert.lengthOf(await db.from('users').where('is_guest', true), 0)
  })

  test('sans token CSRF : 403', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    const response = await browser.post('/api/guests', {}, { csrfToken: '' })
    response.assertStatus(403)
    assert.lengthOf(await db.from('users'), 0)
  })

  test('limites par IP : 20 invités par heure, une autre IP n’est pas bloquée', async ({
    client,
    assert,
  }) => {
    for (let index = 0; index < 20; index++) {
      const browser = new BrowserSession(client)
      await browser.fetchCsrfToken()
      const response = await browser.post('/api/guests', {}, { ip: '10.0.0.1' })
      response.assertStatus(201)
    }
    const blocked = new BrowserSession(client)
    await blocked.fetchCsrfToken()
    const refused = await blocked.post('/api/guests', {}, { ip: '10.0.0.1' })
    refused.assertStatus(429)

    const other = await blocked.post('/api/guests', {}, { ip: '10.0.0.2' })
    other.assertStatus(201)
    assert.lengthOf(await db.from('users').where('is_guest', true), 21)
  })

  test('limite par jour : 60 invités par IP', async ({ client }) => {
    // Les 60 créations de la journée déjà faites depuis cette IP
    await limiter
      .use({ requests: 60, duration: '1 day' })
      .set('guest_ip_day_ip_10.0.0.3', 60, '1 day')
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    const refused = await browser.post('/api/guests', {}, { ip: '10.0.0.3' })
    refused.assertStatus(429)
    const other = await browser.post('/api/guests', {}, { ip: '10.0.0.4' })
    other.assertStatus(201)
  })
})

test.group('Invités | routes', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedCatalogue())

  test('refusées par défaut : compte, emails, exercices, admin → 403 E_ACCOUNT_REQUIRED', async ({
    client,
    assert,
  }) => {
    const { browser } = await startGuest(client)
    const calls = [
      () => browser.put('/api/account/profile', { fullName: 'Awa' }),
      () => browser.put('/api/account/avatar', { avatar: [0, 0, 0, 0, 0, 0] }),
      () => browser.put('/api/account/email', { email: 'awa@yekola.dev' }),
      () => browser.put('/api/account/password', { password: 'motdepasse123' }),
      () => browser.post('/api/account/confirmation-code'),
      () => browser.post('/api/account/email/verification'),
      () => browser.post('/api/account/email/verify', { code: '123456' }),
      () => browser.get('/api/account/google/redirect', { followRedirects: false }),
      () => browser.delete('/api/account', { password: 'x' }),
      () => browser.get('/api/exercises/1'),
      () => browser.post('/api/exercises/1/submit', { code: 'x' }),
      () => browser.get('/api/admin/stats'),
    ]
    for (const call of calls) {
      const response = await call()
      response.assertStatus(403)
      assert.equal(response.body().errors[0].code, 'E_ACCOUNT_REQUIRED')
      assert.equal(response.body().errors[0].message, 'Crée ton profil pour continuer.')
    }
  })

  test('acceptées : session, onboarding, langue, inscription à un cours', async ({
    client,
    assert,
  }) => {
    const { browser, guest } = await startGuest(client)

    const onboarding = await browser.put('/api/onboarding', { goal: 'trouver_emploi' })
    onboarding.assertStatus(200)
    const read = await browser.get('/api/onboarding')
    read.assertStatus(200)

    const locale = await browser.put('/api/account/locale', { locale: 'en' })
    locale.assertStatus(200)
    assert.equal(locale.body().data.locale, 'en')
    await browser.put('/api/account/locale', { locale: 'fr' })

    const enroll = await browser.post('/api/courses/html/enroll')
    enroll.assertStatus(201)
    const plan = await browser.get('/api/courses/html')
    plan.assertStatus(200)
    assert.isTrue(plan.body().data.enrolled)

    await guest.refresh()
    assert.equal(guest.onboardingGoal, 'trouver_emploi')
    assert.isNotNull(guest.onboardingCompletedAt)

    const logout = await browser.post('/api/auth/logout')
    logout.assertStatus(204)
    const me = await browser.get('/api/auth/me')
    me.assertStatus(401)
  })
})

test.group('Invités | 2 leçons au total', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedCatalogue())

  test('2 leçons ouvertes, tous cours confondus ; la 3e : 403 E_ACCOUNT_REQUIRED', async ({
    client,
    assert,
  }) => {
    assert.equal(GUEST_LESSON_LIMIT, 2)
    const { browser, guest } = await startGuest(client)
    await enrollByApi(browser, 'html')
    await enrollByApi(browser, 'css')
    const htmlIntro = await findLessonId('html', 'introduction')
    const cssIntro = await findLessonId('css', 'introduction')
    const htmlSecond = await findLessonId('html', 'les-balises')
    assert.equal(await lessonsLeft(browser), 2)

    await expectStatus(browser.get(`/api/lessons/${htmlIntro}`), 200)
    // Compté dès l'ouverture, avant le QCM
    assert.equal(await lessonsLeft(browser), 1)
    const { response } = await takeQuiz(browser, htmlIntro)
    assert.isTrue(response.body().data.result.passed)
    // Rouvrir la même leçon ne prend pas de place
    await expectStatus(browser.get(`/api/lessons/${htmlIntro}`), 200)
    assert.equal(await lessonsLeft(browser), 1)
    await expectStatus(browser.get(`/api/lessons/${cssIntro}`), 200)
    assert.equal(await lessonsLeft(browser), 0)

    // La leçon suivante d'HTML est ouverte (cadenas), mais c'est la 3e
    const third = await browser.get(`/api/lessons/${htmlSecond}`)
    third.assertStatus(403)
    third.assertBodyContains({
      errors: [
        {
          code: 'E_ACCOUNT_REQUIRED',
          message: 'Tu as fait tes 2 leçons d’essai : crée ton profil pour continuer.',
        },
      ],
    })
    await expectStatus(browser.post(`/api/lessons/${htmlSecond}/quiz/start`), 403)
    const answer = await browser.post(`/api/lessons/${htmlSecond}/quiz/answer`, {
      questionId: 1,
      optionId: 1,
    })
    answer.assertStatus(403)
    assert.equal(answer.body().errors[0].code, 'E_ACCOUNT_REQUIRED')

    // Les 2 leçons d'essai restent accessibles (révision)
    await expectStatus(browser.get(`/api/lessons/${htmlIntro}`), 200)
    await expectStatus(browser.post(`/api/lessons/${cssIntro}/quiz/start`), 201)

    const rows = await progressRows(guest.id)
    assert.sameMembers(
      rows.map((row) => row.lesson_id),
      [htmlIntro, cssIntro]
    )
    // Refus de la 3e : toujours 0, jamais négatif
    assert.equal(await lessonsLeft(browser), 0)
  })

  test('compteur : seules les leçons comptent (pas un niveau ni un exercice)', async ({
    client,
    assert,
  }) => {
    const { browser, guest } = await startGuest(client)
    const level = await db.from('levels').orderBy('id').firstOrFail()
    const exercise = await db.from('level_exercises').orderBy('id').firstOrFail()
    await db.table('user_progress').multiInsert([
      {
        user_id: guest.id,
        level_id: level.id,
        validation_method: 'termine',
        attempts: 0,
        created_at: new Date(),
      },
      { user_id: guest.id, level_exercise_id: exercise.id, attempts: 1, created_at: new Date() },
    ])
    assert.equal(await lessonsLeft(browser), 2)
  })

  test('démarrer un QCM sans lire la leçon prend aussi une place', async ({ client, assert }) => {
    const { browser, guest } = await startGuest(client)
    await enrollByApi(browser, 'html')
    await enrollByApi(browser, 'css')
    const htmlIntro = await findLessonId('html', 'introduction')
    const cssIntro = await findLessonId('css', 'introduction')
    const htmlSecond = await findLessonId('html', 'les-balises')

    await takeQuiz(browser, htmlIntro)
    await expectStatus(browser.post(`/api/lessons/${cssIntro}/quiz/start`), 201)
    assert.lengthOf(await progressRows(guest.id), 2)
    await expectStatus(browser.get(`/api/lessons/${htmlSecond}`), 403)
  })

  test('leçon verrouillée : E_LOCKED d’abord, aucune place prise', async ({ client, assert }) => {
    const { browser, guest } = await startGuest(client)
    await enrollByApi(browser, 'html')
    const third = await findLessonId('html', 'les-titres')
    const response = await browser.get(`/api/lessons/${third}`)
    response.assertStatus(403)
    assert.equal(response.body().errors[0].code, 'E_LOCKED')
    assert.lengthOf(await progressRows(guest.id), 0)
  })

  test('cours pas suivi : E_NOT_ENROLLED, aucune place prise', async ({ client, assert }) => {
    const { browser, guest } = await startGuest(client)
    const intro = await findLessonId('html', 'introduction')
    const response = await browser.get(`/api/lessons/${intro}`)
    response.assertStatus(403)
    assert.equal(response.body().errors[0].code, 'E_NOT_ENROLLED')
    assert.lengthOf(await progressRows(guest.id), 0)
  })

  test('un vrai compte n’a pas de limite', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    const logged = await login(browser)
    assert.isNull(logged.body().data.guestLessonsLeft)
    await enrollByApi(browser, 'html')
    await enrollByApi(browser, 'css')
    const htmlIntro = await findLessonId('html', 'introduction')
    await takeQuiz(browser, htmlIntro)
    await expectStatus(
      browser.get(`/api/lessons/${await findLessonId('css', 'introduction')}`),
      200
    )
    await expectStatus(
      browser.get(`/api/lessons/${await findLessonId('html', 'les-balises')}`),
      200
    )
    // Pas de compteur pour un vrai compte, même après 3 leçons
    assert.isNull(await lessonsLeft(browser))
  })

  test('les réponses d’un invité comptent dans les stats par question (première seulement)', async ({
    client,
    assert,
  }) => {
    const { browser } = await startGuest(client)
    await enrollByApi(browser, 'html')
    const intro = await findLessonId('html', 'introduction')
    const { answers } = await takeQuiz(browser, intro, 1)

    const stats = await db.from('quiz_question_stats')
    let attempts = 0
    let wrong = 0
    for (const row of stats) {
      attempts += row.attempts
      wrong += row.wrong
    }
    assert.equal(attempts, answers.length)
    assert.equal(wrong, 1)

    // Reprise de la question ratée : pas comptée
    await browser.post(`/api/lessons/${intro}/quiz/answer`, answers[0])
    const after = await db.from('quiz_question_stats').sum('attempts as total').first()
    assert.equal(Number(after.total), answers.length)
  })
})

test.group('Invités | 2 leçons demandées en même temps', (group) => {
  group.each.setup(async () => {
    const cleanup = await testUtils.db().truncate()
    await cleanup()
    await limiter.clear()
    return cleanup
  })
  group.each.setup(() => seedCatalogue())

  test('3 leçons ouvertes en même temps avec une place déjà prise : une seule passe', async ({
    client,
    assert,
  }) => {
    const { browser, guest } = await startGuest(client)
    await enrollByApi(browser, 'html')
    await enrollByApi(browser, 'css')
    await browser.put('/api/account/locale', { locale: 'en' })
    await enrollByApi(browser, 'html')
    await browser.put('/api/account/locale', { locale: 'fr' })

    const htmlIntro = await findLessonId('html', 'introduction')
    await takeQuiz(browser, htmlIntro)
    const candidates = [
      await findLessonId('html', 'les-balises'),
      await findLessonId('css', 'introduction'),
      await findLessonId('css', 'introduction'),
      await findLessonId('html', 'les-balises'),
    ]
    const responses = await Promise.all(candidates.map((id) => browser.get(`/api/lessons/${id}`)))
    const statuses = responses.map((response) => response.status()).sort()
    // Une seule des deux leçons a pris la place (les 2 appels à la même leçon passent)
    assert.deepEqual(statuses, [200, 200, 403, 403])
    assert.lengthOf(await progressRows(guest.id), 2)
  })
})

test.group('Invités | activité et nettoyage', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedCatalogue())

  test('dernière activité : réécrite après une heure, pas avant', async ({ client, assert }) => {
    const { browser, guest } = await startGuest(client)

    const recent = DateTime.now().minus({ minutes: 10 })
    await db.from('users').where('id', guest.id).update({ last_active_at: recent.toJSDate() })
    await browser.get('/api/auth/me')
    await guest.refresh()
    assert.isBelow(Math.abs(guest.lastActiveAt!.toMillis() - recent.toMillis()), 1000)

    const old = DateTime.now().minus({ hours: 2 })
    await db.from('users').where('id', guest.id).update({ last_active_at: old.toJSDate() })
    await browser.get('/api/auth/me')
    await guest.refresh()
    assert.isTrue(guest.lastActiveAt! > DateTime.now().minus({ minutes: 1 }))
  })

  test('les invités inactifs depuis 30 jours sont supprimés avec leurs données', async ({
    client,
    assert,
  }) => {
    const { browser: oldBrowser, guest: oldGuest } = await startGuest(client)
    await enrollByApi(oldBrowser, 'html')
    await takeQuiz(oldBrowser, await findLessonId('html', 'introduction'))
    const { guest: recentGuest } = await startGuest(client)
    const user = await createUser()

    const longAgo = DateTime.now().minus({ days: 31 }).toJSDate()
    const notSoLong = DateTime.now().minus({ days: 29 }).toJSDate()
    await db.from('users').where('id', oldGuest.id).update({ last_active_at: longAgo })
    await db.from('users').where('id', recentGuest.id).update({ last_active_at: notSoLong })
    // Un vrai compte inactif n'est jamais touché
    await db
      .from('users')
      .where('id', user.id)
      .update({ last_active_at: longAgo, created_at: longAgo })

    const statsBefore = await db.from('quiz_question_stats').sum('attempts as total').first()
    assert.equal(await pruneGuests(), 1)

    assert.isNull(await User.find(oldGuest.id))
    assert.isNotNull(await User.find(recentGuest.id))
    assert.isNotNull(await User.find(user.id))
    assert.lengthOf(await db.from('enrollments').where('user_id', oldGuest.id), 0)
    assert.lengthOf(await db.from('user_progress').where('user_id', oldGuest.id), 0)
    assert.lengthOf(await db.from('quiz_attempts').where('user_id', oldGuest.id), 0)
    // Les stats par question restent (agrégées, sans lien avec l'invité)
    const statsAfter = await db.from('quiz_question_stats').sum('attempts as total').first()
    assert.equal(statsAfter.total, statsBefore.total)
  })

  test('invité sans date d’activité : sa date de début compte', async ({ client, assert }) => {
    const { guest } = await startGuest(client)
    const longAgo = DateTime.now().minus({ days: 31 }).toJSDate()
    await db
      .from('users')
      .where('id', guest.id)
      .update({ last_active_at: null, guest_started_at: longAgo })
    assert.equal(await pruneGuests(), 1)
  })

  test('invité commencé il y a 40 jours mais actif hier : gardé', async ({ client, assert }) => {
    const { guest } = await startGuest(client)
    await db
      .from('users')
      .where('id', guest.id)
      .update({
        guest_started_at: DateTime.now().minus({ days: 40 }).toJSDate(),
        last_active_at: DateTime.now().minus({ days: 1 }).toJSDate(),
      })
    assert.equal(await pruneGuests(), 0)
    assert.isNotNull(await User.find(guest.id))
  })

  test('commande guests:prune', async ({ assert }) => {
    const ace = await testUtils.app.container.make('ace')
    ace.ui.switchMode('raw')
    const command = await ace.create(GuestsPruneCommand, [])
    await command.exec()
    command.assertSucceeded()
    assert.isTrue(command.logger.getLogs().some((log) => log.message.includes('0 invité(s)')))

    const wrong = await ace.create(GuestsPruneCommand, ['--days=0'])
    await wrong.exec()
    wrong.assertFailed()
  })
})

test.group('Invités | stats admin', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedCatalogue())

  test('les invités sont à part : comptes, inscriptions, onboarding ; QCM compris', async ({
    client,
    assert,
  }) => {
    const { browser: guestBrowser, guest } = await startGuest(client)
    await guestBrowser.put('/api/onboarding', { goal: 'trouver_emploi' })
    await enrollByApi(guestBrowser, 'html')
    await takeQuiz(guestBrowser, await findLessonId('html', 'introduction'), 2)
    await startGuest(client)
    // Ancien invité devenu élève ce mois-ci
    const converted = await createUser('converti@yekola.dev')
    await db
      .from('users')
      .where('id', converted.id)
      .update({ guest_started_at: DateTime.now().minus({ days: 3 }).toJSDate() })

    await createAdmin()
    const admin = new BrowserSession(client)
    await login(admin, 'admin@yekola.dev')
    const response = await admin.get('/api/admin/stats')
    response.assertStatus(200)
    const data = response.body().data

    assert.equal(data.users.total, 2)
    assert.equal(data.users.onboardingCompleted, 0)
    let perDay = 0
    for (const day of data.signupsPerDay) {
      perDay += day.count
    }
    assert.equal(perDay, 2)
    let perWeek = 0
    for (const week of data.signupsPerWeek) {
      perWeek += week.count
    }
    assert.equal(perWeek, 2)
    assert.equal(data.onboarding.goal.counts.trouver_emploi, 0)
    const html = data.courses.find((course: { slug: string; language: string }) => {
      return course.slug === 'html' && course.language === 'fr'
    })
    assert.equal(html.enrollments, 0)

    assert.deepEqual(data.guests, {
      current: 2,
      startedLast30Days: 3,
      convertedLast30Days: 1,
      conversionRate: 33,
    })
    // QCM raté par l'invité : compté dans la qualité du contenu (sous le
    // seuil du classement, les compteurs sont vérifiés dans la base)
    assert.deepEqual(data.failedQuizzes, [])
    const progress = await db.from('user_progress').where('user_id', guest.id)
    assert.lengthOf(progress, 1)
    assert.equal(progress[0].attempts, 1)
    const wrong = await db.from('quiz_question_stats').sum('wrong as total').first()
    assert.equal(Number(wrong.total), 2)
  })
})
