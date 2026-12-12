import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import mail from '@adonisjs/mail/services/main'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import { DateTime } from 'luxon'
import User from '#models/user'
import EmailCodeNotification from '#mails/email_code_notification'
import { BrowserSession, REMEMBER_COOKIE } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, PASSWORD, signupPayload } from '#tests/helpers/auth'
import { enrollInDb, findLessonId, seedCatalogue } from '#tests/helpers/catalogue'
import { enrollByApi, expectStatus, startGuest } from '#tests/helpers/guests'
import { takeQuiz } from '#tests/helpers/quiz'
import { mergeGuestInto } from '#services/guests'
import { googleRoundTrip, restoreGoogle, type FakeGoogleUser } from '#tests/helpers/google'

type Client = ConstructorParameters<typeof BrowserSession>[0]

const AWA_GOOGLE: FakeGoogleUser = { id: 'google-sub-awa', email: 'awa@yekola.dev', name: 'Awa' }

/**
 * Invité qui a fait l'onboarding, suit HTML et CSS, et a réussi
 * l'introduction d'HTML (100 %).
 */
async function activeGuest(client: Client) {
  const { browser, guest } = await startGuest(client)
  await browser.put('/api/onboarding', { goal: 'freelance', dailyMinutes: 10 })
  await enrollByApi(browser, 'html')
  await enrollByApi(browser, 'css')
  const intro = await findLessonId('html', 'introduction')
  const { response } = await takeQuiz(browser, intro)
  response.assertStatus(200)
  return { browser, guest, intro }
}

function progressOf(userId: number, lessonId: number) {
  return db.from('user_progress').where({ user_id: userId, lesson_id: lessonId }).first()
}

async function completedAtOf(userId: number, lessonId: number) {
  const progress = await progressOf(userId, lessonId)
  return progress.completed_at
}

async function enrolledSlugs(userId: number) {
  const rows = await db
    .from('enrollments')
    .join('courses', 'courses.id', 'enrollments.course_id')
    .where('enrollments.user_id', userId)
    .select('courses.slug')
  const slugs: string[] = []
  for (const row of rows) {
    slugs.push(row.slug)
  }
  return slugs.sort()
}

test.group('Invités | inscription : l’invité devient le compte', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedCatalogue())

  test('même ligne, progression et onboarding gardés, plus de limite', async ({
    client,
    assert,
  }) => {
    const mails = mail.fake().mails
    const { browser, guest, intro } = await activeGuest(client)
    // Invité depuis 3 jours : la date d'inscription doit devenir aujourd'hui
    const threeDaysAgo = DateTime.now().minus({ days: 3 }).toJSDate()
    await db
      .from('users')
      .where('id', guest.id)
      .update({ created_at: threeDaysAgo, guest_started_at: threeDaysAgo })
    await guest.refresh()
    const startedAt = guest.guestStartedAt!

    const signup = await browser.post('/api/auth/signup', signupPayload({ rememberMe: true }))
    signup.assertStatus(201)
    const data = signup.body().data
    assert.equal(data.id, guest.id)
    assert.isFalse(data.isGuest)
    // Vrai compte : plus de compteur de leçons d'essai
    assert.isNull(data.guestLessonsLeft)
    assert.equal(data.email, 'awa@yekola.dev')
    assert.equal(data.fullName, 'Awa Mbuyi')
    assert.isFalse(data.emailVerified)
    assert.isNotNull(data.onboardingCompletedAt)
    mails.assertQueued(EmailCodeNotification, (email) => email.purpose === 'verify_email')

    await guest.refresh()
    assert.isFalse(guest.isGuest)
    assert.equal(guest.onboardingGoal, 'freelance')
    assert.equal(guest.guestStartedAt!.toMillis(), startedAt.toMillis())
    assert.isNull(guest.lastActiveAt)
    // Date d'inscription : maintenant (pas le début comme invité)
    assert.isTrue(guest.createdAt > DateTime.now().minus({ minutes: 1 }))
    assert.isTrue(await guest.verifyPassword(PASSWORD))
    assert.lengthOf(await db.from('users'), 1)

    assert.isNotNull(await completedAtOf(guest.id, intro))
    assert.deepEqual(await enrolledSlugs(guest.id), ['css', 'html'])

    // Vrai compte : la 3e leçon s'ouvre, le compte est accessible
    await expectStatus(
      browser.get(`/api/lessons/${await findLessonId('css', 'introduction')}`),
      200
    )
    await expectStatus(
      browser.get(`/api/lessons/${await findLessonId('html', 'les-balises')}`),
      200
    )
    const profile = await browser.put('/api/account/profile', { fullName: 'Awa M.' })
    profile.assertStatus(200)
    assert.isTrue(browser.hasCookie(REMEMBER_COOKIE))
  })

  test('le jeton « se souvenir de moi » de l’invité est retiré', async ({ client, assert }) => {
    const { browser, guest } = await startGuest(client)
    assert.lengthOf(await db.from('remember_me_tokens').where('tokenable_id', guest.id), 1)
    const signup = await browser.post('/api/auth/signup', signupPayload())
    signup.assertStatus(201)
    assert.lengthOf(await db.from('remember_me_tokens').where('tokenable_id', guest.id), 0)
  })

  test('langue : celle de l’invité, sauf si l’inscription en donne une', async ({
    client,
    assert,
  }) => {
    const first = await startGuest(client, { locale: 'en' })
    const kept = await first.browser.post('/api/auth/signup', signupPayload())
    assert.equal(kept.body().data.locale, 'en')

    const second = await startGuest(client, { locale: 'en' })
    const chosen = await second.browser.post(
      '/api/auth/signup',
      signupPayload({ email: 'bola@yekola.dev', locale: 'fr' })
    )
    assert.equal(chosen.body().data.locale, 'fr')
  })

  test('email déjà pris : 422, l’invité reste invité', async ({ client, assert }) => {
    await createUser()
    const { browser, guest } = await startGuest(client)
    const signup = await browser.post('/api/auth/signup', signupPayload())
    signup.assertStatus(422)
    await guest.refresh()
    assert.isTrue(guest.isGuest)
    assert.isNull(guest.email)
  })

  test('visiteur sans session invité : compte créé comme avant', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    const signup = await browser.post('/api/auth/signup', signupPayload())
    signup.assertStatus(201)
    assert.isFalse(signup.body().data.isGuest)
    const user = await User.findByOrFail('email', 'awa@yekola.dev')
    assert.isNull(user.guestStartedAt)
  })
})

test.group('Invités | connexion à un compte existant : fusion', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedCatalogue())

  test('progression fusionnée (meilleur score, essais, réussite), invité supprimé', async ({
    client,
    assert,
  }) => {
    const account = await createUser()
    await enrollInDb(account, 'html')
    const intro = await findLessonId('html', 'introduction')
    // Le compte avait raté l'introduction (60 %), une fois
    await db.table('user_progress').insert({
      user_id: account.id,
      lesson_id: intro,
      attempts: 1,
      best_score: 60,
      created_at: new Date(),
      updated_at: new Date(),
    })

    const { browser, guest } = await activeGuest(client)
    const login = await browser.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: PASSWORD,
    })
    login.assertStatus(200)
    assert.equal(login.body().data.id, account.id)
    assert.isFalse(login.body().data.isGuest)
    assert.isNull(login.body().data.guestLessonsLeft)

    const merged = await progressOf(account.id, intro)
    assert.equal(merged.best_score, 100)
    assert.equal(merged.attempts, 2)
    assert.isNotNull(merged.completed_at)
    assert.deepEqual(await enrolledSlugs(account.id), ['css', 'html'])

    // Onboarding pas fait sur le compte : repris de l'invité
    await account.refresh()
    assert.equal(account.onboardingGoal, 'freelance')
    assert.equal(account.onboardingDailyMinutes, 10)
    assert.isNotNull(account.onboardingCompletedAt)

    assert.isNull(await User.find(guest.id))
    assert.lengthOf(await db.from('quiz_attempts').where('user_id', guest.id), 0)
    const me = await browser.get('/api/auth/me')
    assert.equal(me.body().data.id, account.id)
    assert.isNull(me.body().data.guestLessonsLeft)
  })

  test('le compte garde sa réussite et son onboarding', async ({ client, assert }) => {
    const account = await createUser()
    account.onboardingGoal = 'trouver_emploi'
    account.onboardingCompletedAt = DateTime.now().minus({ days: 3 })
    await account.save()
    await enrollInDb(account, 'html')
    const intro = await findLessonId('html', 'introduction')
    const passedAt = DateTime.now().minus({ days: 2 }).toJSDate()
    await db.table('user_progress').insert({
      user_id: account.id,
      lesson_id: intro,
      attempts: 3,
      best_score: 100,
      completed_at: passedAt,
      created_at: passedAt,
      updated_at: passedAt,
    })

    const { browser } = await startGuest(client)
    await browser.put('/api/onboarding', { goal: 'freelance' })
    await enrollByApi(browser, 'html')
    await takeQuiz(browser, intro, 2)

    const login = await browser.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: PASSWORD,
    })
    login.assertStatus(200)
    const merged = await progressOf(account.id, intro)
    assert.equal(merged.best_score, 100)
    assert.equal(merged.attempts, 4)
    assert.equal(new Date(merged.completed_at).getTime(), passedAt.getTime())
    await account.refresh()
    assert.equal(account.onboardingGoal, 'trouver_emploi')
    assert.deepEqual(await enrolledSlugs(account.id), ['html'])
  })

  test('mot de passe faux : rien ne bouge, l’invité reste connecté', async ({ client, assert }) => {
    await createUser()
    const { browser, guest } = await activeGuest(client)
    const login = await browser.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: 'pas-le-bon',
    })
    login.assertStatus(400)
    assert.isNotNull(await User.find(guest.id))
    const me = await browser.get('/api/auth/me')
    assert.equal(me.body().data.id, guest.id)
    // Toujours invité : 1 leçon d'essai ouverte, il en reste 1
    assert.strictEqual(me.body().data.guestLessonsLeft, 1)
  })
})

test.group('Invités | fusion d’une ligne qui n’est plus un invité', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedCatalogue())

  test('invité déjà converti (autre onglet) : rien n’est fusionné ni supprimé', async ({
    client,
    assert,
  }) => {
    const account = await createUser()
    const { browser, guest } = await activeGuest(client)
    const signup = await browser.post(
      '/api/auth/signup',
      signupPayload({ email: 'bola@yekola.dev' })
    )
    signup.assertStatus(201)

    const merged = await db.transaction((trx) => mergeGuestInto(trx, guest.id, account.id))
    assert.isFalse(merged)
    assert.isNotNull(await User.find(guest.id))
    assert.deepEqual(await enrolledSlugs(account.id), [])
  })
})

test.group('Invités | Google', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedCatalogue())
  group.each.teardown(() => restoreGoogle())

  test('nouveau compte Google : l’invité devient le compte, email vérifié', async ({
    client,
    assert,
  }) => {
    const { browser, guest, intro } = await activeGuest(client)
    const result = await googleRoundTrip(browser, AWA_GOOGLE)
    assert.equal(result.status, 'ok')

    await guest.refresh()
    assert.isFalse(guest.isGuest)
    assert.equal(guest.email, 'awa@yekola.dev')
    assert.equal(guest.fullName, 'Awa')
    assert.isTrue(guest.emailVerified)
    assert.isNull(guest.password)
    assert.lengthOf(await db.from('user_identities').where('user_id', guest.id), 1)
    assert.isNotNull(await completedAtOf(guest.id, intro))
    assert.lengthOf(await db.from('users'), 1)

    const me = await browser.get('/api/auth/me')
    assert.equal(me.body().data.id, guest.id)
    assert.isNull(me.body().data.guestLessonsLeft)
    assert.isTrue(me.body().data.googleLinked)
  })

  test('compte Google existant : progression fusionnée, invité supprimé', async ({
    client,
    assert,
  }) => {
    const account = await createUser()
    account.emailVerifiedAt = DateTime.now()
    await account.save()
    const { browser, guest, intro } = await activeGuest(client)

    const result = await googleRoundTrip(browser, AWA_GOOGLE)
    assert.equal(result.status, 'ok')
    assert.isNull(await User.find(guest.id))
    assert.isNotNull(await completedAtOf(account.id, intro))
    assert.deepEqual(await enrolledSlugs(account.id), ['css', 'html'])
    const me = await browser.get('/api/auth/me')
    assert.equal(me.body().data.id, account.id)
    assert.isNull(me.body().data.guestLessonsLeft)
  })

  test('invité déconnecté avant le retour de Google : pas de conversion', async ({
    client,
    assert,
  }) => {
    const { browser, guest } = await startGuest(client)
    const { startGoogle, fakeGoogle, googleCallback } = await import('#tests/helpers/google')
    const { state } = await startGoogle(browser)
    await browser.post('/api/auth/logout')
    fakeGoogle(AWA_GOOGLE)
    const result = await googleCallback(browser, `code=code-de-test&state=${state}`)
    assert.equal(result.status, 'ok')

    await guest.refresh()
    assert.isTrue(guest.isGuest)
    const created = await User.findByOrFail('email', 'awa@yekola.dev')
    assert.notEqual(created.id, guest.id)
  })
})

test.group('Invités | connexions simultanées', (group) => {
  group.each.setup(async () => {
    const cleanup = await testUtils.db().truncate()
    await cleanup()
    await limiter.clear()
    return cleanup
  })
  group.each.setup(() => seedCatalogue())

  test('deux connexions en même temps : la progression n’est fusionnée qu’une fois', async ({
    client,
    assert,
  }) => {
    const account = await createUser()
    const { browser, guest, intro } = await activeGuest(client)
    const credentials = { email: 'awa@yekola.dev', password: PASSWORD }
    const responses = await Promise.all([
      browser.post('/api/auth/login', credentials),
      browser.post('/api/auth/login', credentials),
    ])
    for (const response of responses) {
      response.assertStatus(200)
    }
    const merged = await progressOf(account.id, intro)
    assert.equal(merged.attempts, 1)
    assert.isNull(await User.find(guest.id))
  })

  test('deux inscriptions en même temps : un seul compte, celui de l’invité', async ({
    client,
    assert,
  }) => {
    const { browser, guest } = await startGuest(client)
    const responses = await Promise.all([
      browser.post('/api/auth/signup', signupPayload()),
      browser.post('/api/auth/signup', signupPayload()),
    ])
    const statuses = responses.map((response) => response.status()).sort()
    // La seconde reçoit l'erreur habituelle « email déjà utilisé », pas une 500
    assert.deepEqual(statuses, [201, 422])
    const refused = responses.find((response) => response.status() === 422)!
    assert.equal(refused.body().errors[0].field, 'email')
    const accounts = await db.from('users').where('email', 'awa@yekola.dev')
    assert.lengthOf(accounts, 1)
    assert.equal(accounts[0].id, guest.id)
  })
})
