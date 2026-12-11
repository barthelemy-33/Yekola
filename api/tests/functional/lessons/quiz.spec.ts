import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import UserProgress from '#models/user_progress'
import Enrollment from '#models/enrollment'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login } from '#tests/helpers/auth'
import { enrollInDb, findLessonId } from '#tests/helpers/catalogue'
import { buildAnswers, seedQuizCourse, takeQuiz } from '#tests/helpers/quiz'
import { validateLevelInDb } from '#tests/helpers/exercises'

type Client = ConstructorParameters<typeof BrowserSession>[0]

const INTRO_EXPLANATION = 'HTML structure le contenu ; le style vient de CSS.'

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

/** Bonne et mauvaise réponse de chaque question de la leçon, dans l'ordre. */
async function questionsOf(lessonId: number) {
  const right = await buildAnswers(lessonId, 0)
  const wrong = await buildAnswers(lessonId, 99)
  const list = []
  for (let index = 0; index < right.answers.length; index++) {
    list.push({ right: right.answers[index], wrong: wrong.answers[index] })
  }
  return list
}

function answer(browser: BrowserSession, lessonId: number, body: Record<string, unknown>) {
  return browser.post(`/api/lessons/${lessonId}/quiz/answer`, body)
}

function start(browser: BrowserSession, lessonId: number) {
  return browser.post(`/api/lessons/${lessonId}/quiz/start`)
}

async function progressOf(userId: number, lessonId: number) {
  return UserProgress.query().where({ user_id: userId, lesson_id: lessonId }).firstOrFail()
}

async function attemptsOf(userId: number, lessonId: number) {
  const progress = await progressOf(userId, lessonId)
  return progress.attempts
}

async function statsTotals() {
  const rows = await db.from('quiz_question_stats')
  let attempts = 0
  let wrong = 0
  for (const row of rows) {
    attempts += row.attempts
    wrong += row.wrong
  }
  return { attempts, wrong }
}

test.group('QCM | accès', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedQuizCourse())

  test('visiteur → 401 au démarrage et à la réponse', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    const lessonId = await findLessonId('html', 'introduction')
    const [first] = await questionsOf(lessonId)

    const started = await start(browser, lessonId)
    started.assertStatus(401)
    const answered = await answer(browser, lessonId, first.right)
    answered.assertStatus(401)
  })

  test('sans token CSRF → 403, rien enregistré', async ({ client, assert }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const [first] = await questionsOf(lessonId)

    const response = await browser.post(`/api/lessons/${lessonId}/quiz/answer`, first.right, {
      csrfToken: '',
    })
    response.assertStatus(403)
    const attempts = await db.from('quiz_attempts').count('* as total')
    assert.equal(Number(attempts[0].total), 0)
  })

  test('connecté mais pas inscrit → 403 E_NOT_ENROLLED', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)
    const lessonId = await findLessonId('html', 'introduction')

    const response = await start(browser, lessonId)
    response.assertStatus(403)
    response.assertBodyContains({ errors: [{ code: 'E_NOT_ENROLLED' }] })
  })

  test('leçon non publiée → 404', async ({ client }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'les-balises')
    await db.from('lessons').where('id', lessonId).update({ is_published: false })

    const response = await start(browser, lessonId)
    response.assertStatus(404)
  })

  test('leçon verrouillée → 403 E_LOCKED, même pour une réponse', async ({ client }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'les-balises')
    const [first] = await questionsOf(lessonId)

    const response = await answer(browser, lessonId, first.right)
    response.assertStatus(403)
    response.assertBodyContains({ errors: [{ code: 'E_LOCKED' }] })
  })
})

test.group('QCM | réponses refusées (422)', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedQuizCourse())

  test('corps mal formé', async ({ client }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')

    const empty = await answer(browser, lessonId, {})
    empty.assertStatus(422)
    const malformed = await answer(browser, lessonId, { questionId: 'a', optionId: 1 })
    malformed.assertStatus(422)
  })

  test("question d'une autre leçon : rien enregistré", async ({ client, assert }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const other = await questionsOf(await findLessonId('html', 'les-balises'))

    const response = await answer(browser, lessonId, other[0].right)
    response.assertStatus(422)
    response.assertBodyContains({ errors: [{ field: 'questionId', rule: 'quiz.unknownQuestion' }] })

    const answers = await db.from('quiz_attempt_answers')
    assert.lengthOf(answers, 0)
    assert.deepEqual(await statsTotals(), { attempts: 0, wrong: 0 })
  })

  test('réponse appartenant à une autre question', async ({ client, assert }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const questions = await questionsOf(lessonId)

    const response = await answer(browser, lessonId, {
      questionId: questions[0].right.questionId,
      optionId: questions[1].right.optionId,
    })
    response.assertStatus(422)
    response.assertBodyContains({ errors: [{ field: 'optionId', rule: 'quiz.unknownOption' }] })
    assert.lengthOf(await db.from('quiz_attempt_answers'), 0)
  })
})

test.group('QCM | correction question par question', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedQuizCourse())

  test('bonne réponse : juste, bonne réponse et explication, pas encore de résultat', async ({
    client,
    assert,
  }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const [first] = await questionsOf(lessonId)
    const started = await start(browser, lessonId)
    started.assertStatus(201)

    const response = await answer(browser, lessonId, first.right)
    response.assertStatus(200)
    assert.deepEqual(response.body().data, {
      questionId: first.right.questionId,
      correct: true,
      correctOptionId: first.right.optionId,
      explanation: INTRO_EXPLANATION,
      counted: true,
      remaining: 4,
      result: null,
    })
  })

  test('mauvaise réponse : faux, avec la bonne réponse et l’explication', async ({
    client,
    assert,
  }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const [first] = await questionsOf(lessonId)

    const response = await answer(browser, lessonId, first.wrong)
    const data = response.body().data
    assert.isFalse(data.correct)
    assert.equal(data.correctOptionId, first.right.optionId)
    assert.equal(data.explanation, INTRO_EXPLANATION)
    assert.isTrue(data.counted)
  })

  test('démarrer renvoie le nombre de questions', async ({ client, assert }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const response = await start(browser, lessonId)
    response.assertStatus(201)
    assert.deepEqual(response.body().data, { total: 5 })
  })

  test('sans-faute : la dernière réponse porte le résultat, la leçon est validée', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const { response, correctOptionIds } = await takeQuiz(browser, lessonId)

    response.assertStatus(200)
    const data = response.body().data
    assert.equal(data.remaining, 0)
    const result = data.result
    assert.isTrue(result.passed)
    assert.equal(result.score, 100)
    assert.equal(result.passScore, 80)
    assert.equal(result.correctCount, 5)
    assert.equal(result.total, 5)
    assert.equal(result.results[0].explanation, INTRO_EXPLANATION)
    for (const item of result.results) {
      assert.equal(item.correctOptionId, correctOptionIds.get(item.questionId))
    }
    assert.equal(result.progress.attempts, 1)
    assert.isString(result.progress.completedAt)
    assert.deepEqual(result.next, {
      type: 'lesson',
      id: await findLessonId('html', 'les-balises'),
      title: 'Les balises',
    })
    assert.equal(result.unlocked.id, await findLessonId('html', 'les-balises'))

    const progress = await progressOf(user.id, lessonId)
    assert.equal(progress.attempts, 1)
    assert.equal(progress.bestScore, 100)
    assert.isNotNull(progress.completedAt)
  })

  test('seuil 80 % avec 5 questions : 4/5 réussit, 3/5 échoue', async ({ client, assert }) => {
    const { user, browser } = await enrolledStudent(client)
    await validateLevelInDb(user.id, 'debutant')
    const lessonId = await findLessonId('html', 'quiz-cinq')

    const fail = await takeQuiz(browser, lessonId, 2)
    assert.isFalse(fail.response.body().data.result.passed)
    assert.equal(fail.response.body().data.result.score, 60)
    assert.isNull(fail.response.body().data.result.progress.completedAt)

    const pass = await takeQuiz(browser, lessonId, 1)
    assert.isTrue(pass.response.body().data.result.passed)
    assert.equal(pass.response.body().data.result.score, 80)
  })

  test('seule la première réponse compte : se corriger ensuite ne change pas le score', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await enrolledStudent(client)
    await validateLevelInDb(user.id, 'debutant')
    const lessonId = await findLessonId('html', 'quiz-cinq')
    const questions = await questionsOf(lessonId)
    await start(browser, lessonId)

    // Deux erreurs, aussitôt corrigées : les corrections ne comptent pas.
    for (const question of questions.slice(0, 2)) {
      await answer(browser, lessonId, question.wrong)
      const retry = await answer(browser, lessonId, question.right)
      assert.isTrue(retry.body().data.correct)
      assert.isFalse(retry.body().data.counted)
    }
    let last = null
    for (const question of questions.slice(2)) {
      last = await answer(browser, lessonId, question.right)
    }
    const result = last?.body().data.result
    assert.equal(result.score, 60)
    assert.isFalse(result.passed)

    // Stats : 5 premières réponses dont 2 fausses, rien pour les corrections.
    assert.deepEqual(await statsTotals(), { attempts: 5, wrong: 2 })
  })

  test('reprise des questions ratées après la fin : corrigée, sans rien compter', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const questions = await questionsOf(lessonId)
    await takeQuiz(browser, lessonId, 1)
    const statsBefore = await statsTotals()

    const retry = await answer(browser, lessonId, questions[0].right)
    retry.assertStatus(200)
    assert.include(retry.body().data, { correct: true, counted: false, result: null })

    assert.deepEqual(await statsTotals(), statsBefore)
    assert.equal(await attemptsOf(user.id, lessonId), 1)
  })

  test('Réessayer : nouvel essai, meilleur score gardé, validation jamais retirée', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')

    await takeQuiz(browser, lessonId, 2)
    const pass = await takeQuiz(browser, lessonId, 0)
    const completedAt = pass.response.body().data.result.progress.completedAt
    const again = await takeQuiz(browser, lessonId, 3)

    const progress = again.response.body().data.result.progress
    assert.equal(progress.attempts, 3)
    assert.equal(progress.bestScore, 100)
    assert.equal(progress.completedAt, completedAt)
    // La leçon était déjà ouverte : rien de nouveau débloqué.
    assert.isNull(again.response.body().data.result.unlocked)
    assert.equal(await attemptsOf(user.id, lessonId), 3)
  })

  test('démarrer abandonne l’essai laissé à moitié', async ({ client, assert }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const questions = await questionsOf(lessonId)
    await start(browser, lessonId)
    await answer(browser, lessonId, questions[0].wrong)

    const { response } = await takeQuiz(browser, lessonId, 0)
    assert.equal(response.body().data.result.score, 100)
    const open = await db.from('quiz_attempts').whereNull('finished_at')
    assert.lengthOf(open, 0)
  })

  test('répondre sans avoir démarré : un essai est créé', async ({ client, assert }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    let last = null
    for (const question of await questionsOf(lessonId)) {
      last = await answer(browser, lessonId, question.right)
    }
    assert.isTrue(last?.body().data.result.passed)
  })

  test("chaque réponse met à jour l'activité sur le cours", async ({ client, assert }) => {
    const { user, browser } = await enrolledStudent(client)
    await db
      .from('enrollments')
      .where('user_id', user.id)
      .update({ last_activity_at: new Date('2026-01-01T00:00:00Z') })
    const lessonId = await findLessonId('html', 'introduction')
    const [first] = await questionsOf(lessonId)

    await answer(browser, lessonId, first.right)

    const enrollment = await Enrollment.query().where('user_id', user.id).firstOrFail()
    assert.isTrue(enrollment.lastActivityAt.toMillis() > Date.parse('2026-01-02T00:00:00Z'))
  })
})

test.group('QCM | réponse renvoyée (perdue par le réseau)', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedQuizCourse())

  test('même réponse renvoyée : même résultat, comptée une seule fois', async ({
    client,
    assert,
  }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const [first] = await questionsOf(lessonId)
    await start(browser, lessonId)

    const original = await answer(browser, lessonId, first.wrong)
    const replay = await answer(browser, lessonId, first.wrong)
    replay.assertStatus(200)
    assert.deepEqual(replay.body(), original.body())
    assert.lengthOf(await db.from('quiz_attempt_answers'), 1)
    assert.deepEqual(await statsTotals(), { attempts: 1, wrong: 1 })
  })

  test('dernière réponse renvoyée : même résultat du QCM, rien de compté deux fois', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const questions = await questionsOf(lessonId)
    const { response: original } = await takeQuiz(browser, lessonId, 1)
    const statsBefore = await statsTotals()

    const last = questions[questions.length - 1].right
    const replay = await answer(browser, lessonId, last)
    replay.assertStatus(200)
    assert.deepEqual(replay.body(), original.body())
    assert.isNotNull(replay.body().data.result)

    assert.deepEqual(await statsTotals(), statsBefore)
    assert.equal(await attemptsOf(user.id, lessonId), 1)
  })

  test('réponse non finale renvoyée après la fin : même résultat qu’au départ', async ({
    client,
    assert,
  }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const questions = await questionsOf(lessonId)
    await start(browser, lessonId)
    const original = await answer(browser, lessonId, questions[1].wrong)
    for (const question of [questions[0], ...questions.slice(2)]) {
      await answer(browser, lessonId, question.right)
    }

    const replay = await answer(browser, lessonId, questions[1].wrong)
    assert.deepEqual(replay.body(), original.body())
    assert.equal(replay.body().data.remaining, 4)
    assert.isNull(replay.body().data.result)
  })
})

/**
 * Envois RÉELLEMENT simultanés : pas de transaction globale (une seule
 * connexion rendrait les requêtes séquentielles). Chaque requête a sa propre
 * connexion ; la base est vidée après chaque test.
 */
test.group('QCM | envois réellement simultanés', (group) => {
  group.each.setup(async () => {
    const cleanup = await testUtils.db().truncate()
    await cleanup()
    await limiter.clear()
    return cleanup
  })
  group.each.setup(() => seedQuizCourse())

  test('même première réponse envoyée 5 fois en même temps : comptée une fois', async ({
    client,
    assert,
  }) => {
    const { browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const [first] = await questionsOf(lessonId)

    const calls = []
    for (let index = 0; index < 5; index++) {
      calls.push(answer(browser, lessonId, first.wrong))
    }
    const responses = await Promise.all(calls)
    for (const response of responses) {
      response.assertStatus(200)
      assert.isTrue(response.body().data.counted)
    }
    for (const response of responses) {
      assert.deepEqual(response.body(), responses[0].body())
    }
    assert.lengthOf(await db.from('quiz_attempts'), 1)
    assert.lengthOf(await db.from('quiz_attempt_answers'), 1)
    assert.deepEqual(await statsTotals(), { attempts: 1, wrong: 1 })
  })

  test('dernières réponses simultanées : le QCM n’est terminé qu’une fois', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')
    const questions = await questionsOf(lessonId)
    await start(browser, lessonId)
    for (const question of questions.slice(0, 3)) {
      await answer(browser, lessonId, question.right)
    }

    const responses = await Promise.all([
      answer(browser, lessonId, questions[3].right),
      answer(browser, lessonId, questions[4].right),
    ])
    const results = []
    for (const response of responses) {
      response.assertStatus(200)
      if (response.body().data.result) {
        results.push(response.body().data.result)
      }
    }
    assert.lengthOf(results, 1)
    // Leçon suivante et leçon débloquée, calculées dans la transaction de fin.
    const balises = await findLessonId('html', 'les-balises')
    assert.equal(results[0].next.id, balises)
    assert.equal(results[0].unlocked.id, balises)
    assert.equal(await attemptsOf(user.id, lessonId), 1)
    assert.deepEqual(await statsTotals(), { attempts: 5, wrong: 0 })
  })
})

test.group('Leçon | « déjà ouverte »', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedQuizCourse())

  test('ouvrir une leçon crée sa ligne de progression, sans tentative', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await enrolledStudent(client)
    const lessonId = await findLessonId('html', 'introduction')

    const first = await browser.get(`/api/lessons/${lessonId}`)
    assert.isNull(first.body().data.progress)
    await browser.get(`/api/lessons/${lessonId}`)

    const rows = await UserProgress.query().where({ user_id: user.id, lesson_id: lessonId })
    assert.lengthOf(rows, 1)
    assert.equal(rows[0].attempts, 0)
    assert.isNull(rows[0].completedAt)
    assert.isNull(rows[0].bestScore)

    await takeQuiz(browser, lessonId)
    const after = await browser.get(`/api/lessons/${lessonId}`)
    assert.equal(after.body().data.progress.attempts, 1)
    assert.equal(after.body().data.progress.bestScore, 100)
  })
})
