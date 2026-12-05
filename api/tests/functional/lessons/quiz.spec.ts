import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import UserProgress from '#models/user_progress'
import Enrollment from '#models/enrollment'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login } from '#tests/helpers/auth'
import { enrollInDb, findLessonId } from '#tests/helpers/catalogue'
import { buildAnswers, seedQuizCourse } from '#tests/helpers/quiz'
import { validateLevelInDb } from '#tests/helpers/exercises'

type Client = ConstructorParameters<typeof BrowserSession>[0]

/**
 * Élève connecté et inscrit au cours HTML.
 */
async function enrolledStudent(client: Client) {
  const user = await createUser()
  await enrollInDb(user, 'html')
  const browser = new BrowserSession(client)
  await login(browser)
  return { user, browser }
}

async function submit(browser: BrowserSession, lessonSlug: string, wrongCount = 0) {
  const lessonId = await findLessonId('html', lessonSlug)
  const { answers, correctOptionIds } = await buildAnswers(lessonId, wrongCount)
  const response = await browser.post(`/api/lessons/${lessonId}/quiz`, { answers })
  return { response, lessonId, answers, correctOptionIds }
}

async function progressOf(userId: number, lessonId: number) {
  return UserProgress.query().where({ user_id: userId, lesson_id: lessonId }).firstOrFail()
}

test.group('QCM | accès', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedQuizCourse())

  test('visiteur → 401', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    const { response } = await submit(browser, 'introduction')
    response.assertStatus(401)
  })

  test('sans token CSRF → 403, rien enregistré', async ({ client, assert }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const { answers } = await buildAnswers(lessonId)

    const response = await browser.post(
      `/api/lessons/${lessonId}/quiz`,
      { answers },
      { csrfToken: '' }
    )
    response.assertStatus(403)
    const rows = await db.from('user_progress').count('* as total')
    assert.equal(Number(rows[0].total), 0)
  })

  test('connecté mais pas inscrit → 403 E_NOT_ENROLLED', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const { response } = await submit(browser, 'introduction')
    response.assertStatus(403)
    response.assertBodyContains({ errors: [{ code: 'E_NOT_ENROLLED' }] })
  })

  test('leçon non publiée → 404', async ({ client }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'les-balises')
    await db.from('lessons').where('id', lessonId).update({ is_published: false })

    const { response } = await submit(browser, 'les-balises')
    response.assertStatus(404)
  })
})

test.group('QCM | validation des réponses (422)', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedQuizCourse())

  test('liste vide ou mal formée', async ({ client }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')

    const empty = await browser.post(`/api/lessons/${lessonId}/quiz`, { answers: [] })
    empty.assertStatus(422)
    const malformed = await browser.post(`/api/lessons/${lessonId}/quiz`, {
      answers: [{ questionId: 'a', optionId: 1 }],
    })
    malformed.assertStatus(422)
  })

  test('question sans réponse', async ({ client }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const { answers } = await buildAnswers(lessonId)

    const response = await browser.post(`/api/lessons/${lessonId}/quiz`, {
      answers: [answers[0]],
    })
    response.assertStatus(422)
    response.assertBodyContains({ errors: [{ rule: 'quiz.missingAnswer' }] })
  })

  test('question en double', async ({ client }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const { answers } = await buildAnswers(lessonId)

    const response = await browser.post(`/api/lessons/${lessonId}/quiz`, {
      answers: [...answers, answers[0]],
    })
    response.assertStatus(422)
    response.assertBodyContains({ errors: [{ rule: 'quiz.duplicateQuestion' }] })
  })

  test("question d'une autre leçon", async ({ client }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const otherLesson = await findLessonId('html', 'les-balises')
    const { answers } = await buildAnswers(lessonId)
    const { answers: other } = await buildAnswers(otherLesson)

    const response = await browser.post(`/api/lessons/${lessonId}/quiz`, {
      answers: [...answers, other[0]],
    })
    response.assertStatus(422)
    response.assertBodyContains({ errors: [{ rule: 'quiz.unknownQuestion' }] })
  })

  test('réponse appartenant à une autre question', async ({ client, assert }) => {
    const { user, browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const { answers } = await buildAnswers(lessonId)

    const response = await browser.post(`/api/lessons/${lessonId}/quiz`, {
      answers: [{ questionId: answers[0].questionId, optionId: answers[1].optionId }, answers[1]],
    })
    response.assertStatus(422)
    response.assertBodyContains({ errors: [{ rule: 'quiz.unknownOption' }] })

    const rows = await UserProgress.query().where('user_id', user.id)
    assert.lengthOf(rows, 0, 'une soumission invalide ne compte pas comme tentative')
  })
})

test.group('QCM | correction', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedQuizCourse())

  test('100 % : réussi, explications et bonnes réponses révélées', async ({ client, assert }) => {
    const { user, browser } = await enrolledStudent(client)
    const { response, lessonId, correctOptionIds } = await submit(browser, 'introduction')

    response.assertStatus(200)
    const result = response.body().data
    assert.isTrue(result.passed)
    assert.equal(result.score, 100)
    assert.equal(result.passScore, 80)
    assert.equal(result.correctCount, 2)
    assert.equal(result.total, 2)
    assert.equal(
      result.results[0].explanation,
      'HTML structure le contenu ; le style vient de CSS.'
    )
    assert.isNull(result.results[1].explanation)
    for (const question of result.results) {
      assert.isTrue(question.correct)
      assert.equal(question.correctOptionId, correctOptionIds.get(question.questionId))
    }

    assert.equal(result.progress.attempts, 1)
    assert.equal(result.progress.bestScore, 100)
    assert.isString(result.progress.completedAt)

    const progress = await progressOf(user.id, lessonId)
    assert.equal(progress.attempts, 1)
    assert.equal(progress.bestScore, 100)
    assert.isNotNull(progress.completedAt)
  })

  test('échec : bon/faux et explications, aucune bonne réponse révélée', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await enrolledStudent(client)
    const { response, lessonId } = await submit(browser, 'introduction', 1)

    response.assertStatus(200)
    const result = response.body().data
    assert.isFalse(result.passed)
    assert.equal(result.score, 50)
    assert.isFalse(result.results[0].correct)
    assert.isTrue(result.results[1].correct)
    assert.equal(
      result.results[0].explanation,
      'HTML structure le contenu ; le style vient de CSS.'
    )
    assert.notInclude(JSON.stringify(response.body()), 'correctOptionId')
    assert.isNull(result.progress.completedAt)

    const progress = await progressOf(user.id, lessonId)
    assert.equal(progress.attempts, 1)
    assert.equal(progress.bestScore, 50)
    assert.isNull(progress.completedAt)
  })

  test('seuil 80 % avec 5 questions : 4/5 réussit, 3/5 échoue', async ({ client, assert }) => {
    const { user, browser } = await enrolledStudent(client)
    // Ce test porte sur la correction : niveau validé, toutes ses leçons ouvertes
    await validateLevelInDb(user.id, 'debutant')

    const fail = await submit(browser, 'quiz-cinq', 2)
    assert.isFalse(fail.response.body().data.passed)
    assert.equal(fail.response.body().data.score, 60)

    const pass = await submit(browser, 'quiz-cinq', 1)
    const result = pass.response.body().data
    assert.isTrue(result.passed)
    assert.equal(result.score, 80)
    // Réussite avec une erreur : la bonne réponse de la question ratée est révélée
    assert.isFalse(result.results[0].correct)
    assert.equal(
      result.results[0].correctOptionId,
      pass.correctOptionIds.get(result.results[0].questionId)
    )
  })

  test('seuil 80 % avec 4 questions : 3/4 (75 %) échoue', async ({ client, assert }) => {
    const { user, browser } = await enrolledStudent(client)
    await validateLevelInDb(user.id, 'debutant')

    const { response } = await submit(browser, 'quiz-quatre', 1)
    assert.isFalse(response.body().data.passed)
    assert.equal(response.body().data.score, 75)
  })

  test('tentatives : meilleur score gardé, une révision ratée ne retire pas la validation', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await enrolledStudent(client)

    await submit(browser, 'introduction', 1)
    const pass = await submit(browser, 'introduction', 0)
    const completedAt = pass.response.body().data.progress.completedAt
    const again = await submit(browser, 'introduction', 2)

    const progress = again.response.body().data.progress
    assert.equal(progress.attempts, 3)
    assert.equal(progress.bestScore, 100)
    assert.equal(progress.completedAt, completedAt)

    const row = await progressOf(user.id, pass.lessonId)
    assert.equal(row.attempts, 3)
    assert.equal(row.bestScore, 100)
  })

  test('deux soumissions simultanées : deux tentatives, une seule ligne', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const { answers } = await buildAnswers(lessonId)

    const responses = await Promise.all([
      browser.post(`/api/lessons/${lessonId}/quiz`, { answers }),
      browser.post(`/api/lessons/${lessonId}/quiz`, { answers }),
    ])
    for (const response of responses) {
      response.assertStatus(200)
    }

    const rows = await UserProgress.query().where({ user_id: user.id, lesson_id: lessonId })
    assert.lengthOf(rows, 1)
    assert.equal(rows[0].attempts, 2)
  })

  test("GET /api/lessons/:id renvoie la progression de l'élève", async ({ client, assert }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')

    const before = await browser.get(`/api/lessons/${lessonId}`)
    assert.isNull(before.body().data.progress)

    await submit(browser, 'introduction')
    const after = await browser.get(`/api/lessons/${lessonId}`)
    const progress = after.body().data.progress
    assert.equal(progress.attempts, 1)
    assert.equal(progress.bestScore, 100)
    assert.isString(progress.completedAt)
  })

  test("la soumission met à jour l'activité sur le cours", async ({ client, assert }) => {
    const { user, browser } = await enrolledStudent(client)
    await db
      .from('enrollments')
      .where('user_id', user.id)
      .update({ last_activity_at: new Date('2026-01-01T00:00:00Z') })

    await submit(browser, 'introduction')

    const enrollment = await Enrollment.query().where('user_id', user.id).firstOrFail()
    assert.isTrue(enrollment.lastActivityAt.toMillis() > Date.parse('2026-01-02T00:00:00Z'))
  })
})
