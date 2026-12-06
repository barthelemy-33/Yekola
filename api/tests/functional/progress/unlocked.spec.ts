import { test } from '@japa/runner'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login } from '#tests/helpers/auth'
import { enrollInDb, findLessonId } from '#tests/helpers/catalogue'
import { buildAnswers } from '#tests/helpers/quiz'
import { completeLessonInDb } from '#tests/helpers/progress'
import { HTML_SOLUTION, JS_SOLUTION, exerciseIdOf, seedThreeLevels } from '#tests/helpers/exercises'

type Client = ConstructorParameters<typeof BrowserSession>[0]

async function enrolledStudent(client: Client) {
  const user = await createUser()
  await enrollInDb(user, 'html')
  const browser = new BrowserSession(client)
  await login(browser)
  return { user, browser }
}

async function passQuiz(browser: BrowserSession, slug: string, wrongCount = 0) {
  const id = await findLessonId('html', slug)
  const { answers } = await buildAnswers(id, wrongCount)
  const response = await browser.post(`/api/lessons/${id}/quiz`, { answers })
  return response.body().data
}

async function submitExercise(
  browser: BrowserSession,
  difficulty: 'debutant' | 'intermediaire',
  code: string
) {
  const id = await exerciseIdOf(difficulty)
  const response = await browser.post(`/api/exercises/${id}/submit`, { code })
  return response.body().data
}

test.group('Progression | déblocages dans les réponses', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedThreeLevels())

  test('QCM : unlocked à la première réussite seulement, next toujours', async ({
    client,
    assert,
  }) => {
    const { browser } = await enrolledStudent(client)
    const balises = await findLessonId('html', 'les-balises')

    // 2 erreurs sur 5 : 60 %, QCM raté
    const failed = await passQuiz(browser, 'introduction', 2)
    assert.isNull(failed.unlocked)
    assert.equal(failed.next.title, "C'est quoi HTML ?", 'il faut encore réussir l’introduction')

    const first = await passQuiz(browser, 'introduction')
    assert.deepEqual(first.unlocked, { id: balises, title: 'Les balises' })
    assert.deepEqual(first.next, { type: 'lesson', id: balises, title: 'Les balises' })

    const again = await passQuiz(browser, 'introduction')
    assert.isNull(again.unlocked, 'deuxième réussite : rien de nouveau')
  })

  test('QCM de la dernière leçon : rien à débloquer, la suite est l’exercice', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await enrolledStudent(client)
    await completeLessonInDb(user.id, await findLessonId('html', 'introduction'))
    await completeLessonInDb(user.id, await findLessonId('html', 'les-balises'))

    const result = await passQuiz(browser, 'les-titres')
    assert.isNull(result.unlocked)
    assert.deepEqual(result.next, {
      type: 'exercise',
      id: await exerciseIdOf('debutant'),
      title: 'Ta première page',
    })
  })

  test('exercice : levelUnlocked à la première validation seulement', async ({
    client,
    assert,
  }) => {
    const { browser } = await enrolledStudent(client)

    const failed = await submitExercise(browser, 'debutant', '<p>raté</p>')
    assert.isNull(failed.levelUnlocked)

    const first = await submitExercise(browser, 'debutant', HTML_SOLUTION)
    assert.deepEqual(first.levelUnlocked, { difficulty: 'intermediaire', title: 'Intermédiaire' })
    assert.equal(first.next.type, 'lesson')
    assert.equal(first.next.title, 'rappel')

    const again = await submitExercise(browser, 'debutant', HTML_SOLUTION)
    assert.isNull(again.levelUnlocked)
  })

  test('dernier niveau validé : cours terminé, rien à débloquer', async ({ client, assert }) => {
    const { browser } = await enrolledStudent(client)
    await submitExercise(browser, 'debutant', HTML_SOLUTION)
    const intermediate = await submitExercise(browser, 'intermediaire', JS_SOLUTION)
    assert.deepEqual(intermediate.levelUnlocked, { difficulty: 'difficile', title: 'Difficile' })

    const id = await exerciseIdOf('difficile')
    const response = await browser.post(`/api/exercises/${id}/submit`, {
      code: 'h1 { color: red }',
    })
    const result = response.body().data
    assert.isNull(result.levelUnlocked)
    assert.isNull(result.next)
    assert.isTrue(result.courseCompleted)
  })
})
