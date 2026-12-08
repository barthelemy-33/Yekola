import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import testUtils from '@adonisjs/core/services/test_utils'
import { DateTime } from 'luxon'
import UserProgress from '#models/user_progress'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createAdmin, createUser, isolateEachTest, login } from '#tests/helpers/auth'
import { enrollInDb, findLessonId } from '#tests/helpers/catalogue'
import { buildAnswers } from '#tests/helpers/quiz'
import { syncSample } from '#tests/helpers/content'
import { recordQuestionStats } from '#services/quiz_question_stats'

async function statsAs(client: any) {
  const browser = new BrowserSession(client)
  await login(browser, 'admin@yekola.dev')
  const response = await browser.get('/api/admin/stats')
  response.assertStatus(200)
  return response.body().data
}

async function inactiveForDays(userId: number, days: number) {
  await db
    .from('enrollments')
    .where('user_id', userId)
    .update({ last_activity_at: DateTime.now().minus({ days }).toJSDate() })
}

test.group('Admin | statistiques d’apprentissage', (group) => {
  isolateEachTest(group)

  /**
   * Cours html d'exemple : 3 leçons + 1 exercice = 4 unités.
   * - Awa : leçon 1 réussie (2 essais), active → 25 %.
   * - Kevin : leçon 1 ratée 3 fois, inactif 20 jours → abandon sur la leçon 1.
   * - Grâce : leçon 1 réussie (1 essai), inactive 20 jours → abandon sur la leçon 2.
   */
  async function seedLearners() {
    await syncSample()
    await createAdmin()
    const intro = await findLessonId('html', 'introduction')
    const learners = []
    for (const email of ['awa@yekola.dev', 'kevin@yekola.dev', 'grace@yekola.dev']) {
      const user = await createUser(email)
      await enrollInDb(user, 'html')
      learners.push(user)
    }
    const [awa, kevin, grace] = learners
    await UserProgress.create({
      userId: awa.id,
      lessonId: intro,
      attempts: 2,
      completedAt: DateTime.now(),
    })
    await UserProgress.create({ userId: kevin.id, lessonId: intro, attempts: 3 })
    await UserProgress.create({
      userId: grace.id,
      lessonId: intro,
      attempts: 1,
      completedAt: DateTime.now(),
    })
    await inactiveForDays(kevin.id, 20)
    await inactiveForDays(grace.id, 20)
    return { intro }
  }

  test('cours suivis et progression moyenne (même calcul que le parcours)', async ({
    client,
    assert,
  }) => {
    await seedLearners()
    const data = await statsAs(client)

    const html = data.courses.find((course: any) => course.slug === 'html')
    // (25 + 0 + 25) / 3 = 16,7 → 17
    assert.deepEqual(html, {
      slug: 'html',
      language: 'fr',
      title: 'HTML',
      enrollments: 3,
      averagePercent: 17,
      completed: 0,
    })
  })

  test('abandons : élèves inactifs depuis 14 jours, à l’étape où ils se sont arrêtés', async ({
    client,
    assert,
  }) => {
    await seedLearners()
    const data = await statsAs(client)

    assert.equal(data.dropOffs.inactiveDays, 14)
    assert.equal(data.dropOffs.inactiveLearners, 2)
    const titles = data.dropOffs.steps.map((step: any) => `${step.title}:${step.learners}`)
    assert.sameMembers(titles, ["C'est quoi HTML ?:1", 'Les balises:1'])
  })

  test('QCM les plus ratés : essais moins réussites', async ({ client, assert }) => {
    await seedLearners()
    const data = await statsAs(client)

    // 2 + 3 + 1 = 6 essais, 2 réussites → 4 ratés (67 %)
    assert.deepEqual(data.failedQuizzes, [
      {
        course: 'html',
        language: 'fr',
        lesson: "C'est quoi HTML ?",
        attempts: 6,
        failedAttempts: 4,
        failureRate: 67,
      },
    ])
  })

  test('questions les plus ratées : compteurs remplis par la correction du QCM', async ({
    client,
    assert,
  }) => {
    const { intro } = await seedLearners()
    const browser = new BrowserSession(client)
    await login(browser, 'awa@yekola.dev')

    // 2 erreurs sur 5, puis un sans-faute
    const failed = await buildAnswers(intro, 2)
    const first = await browser.post(`/api/lessons/${intro}/quiz`, { answers: failed.answers })
    first.assertStatus(200)
    const passed = await buildAnswers(intro, 0)
    const second = await browser.post(`/api/lessons/${intro}/quiz`, { answers: passed.answers })
    second.assertStatus(200)

    const counters = await db.from('quiz_question_stats').orderBy('quiz_question_id')
    assert.lengthOf(counters, 5)
    let attempts = 0
    let wrong = 0
    for (const counter of counters) {
      attempts += counter.attempts
      wrong += counter.wrong
    }
    assert.equal(attempts, 10)
    assert.equal(wrong, 2)

    const data = await statsAs(client)
    assert.lengthOf(data.missedQuestions, 2)
    assert.equal(data.missedQuestions[0].attempts, 2)
    assert.equal(data.missedQuestions[0].wrong, 1)
    assert.equal(data.missedQuestions[0].errorRate, 50)
    assert.notInclude(JSON.stringify(data), 'awa@yekola.dev')
  })

  test('inscriptions par semaine : 12 semaines', async ({ client, assert }) => {
    await createAdmin()
    const data = await statsAs(client)
    assert.lengthOf(data.signupsPerWeek, 12)
    assert.equal(data.signupsPerWeek[11].count, 1)
  })
})

/**
 * Sans transaction partagée : chaque appel a sa propre connexion, les
 * incrémentations sont réellement simultanées (base vidée après le test).
 */
test.group('Admin | compteurs des questions, appels simultanés', (group) => {
  group.each.setup(async () => {
    const cleanup = await testUtils.db().truncate()
    await cleanup()
    return cleanup
  })

  test('20 corrections simultanées : aucune perdue', async ({ assert }) => {
    await syncSample()
    const question = await db.from('quiz_questions').select('id').first()
    const calls = []
    for (let i = 0; i < 20; i++) {
      calls.push(
        db.transaction((trx) =>
          recordQuestionStats(trx, [{ questionId: question.id, correct: i % 2 === 0 }])
        )
      )
    }
    await Promise.all(calls)
    const counter = await db
      .from('quiz_question_stats')
      .where('quiz_question_id', question.id)
      .first()
    assert.equal(counter.attempts, 20)
    assert.equal(counter.wrong, 10)
  })
})
