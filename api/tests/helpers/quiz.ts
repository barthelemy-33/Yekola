import QuizQuestion from '#models/quiz_question'
import type { BrowserSession } from '#tests/helpers/browser_session'
import ContentSync from '#services/content/content_sync'
import { sampleContent } from '#tests/helpers/content'
import type { QuestionContent } from '#types/content'

function questions(count: number): QuestionContent[] {
  const list: QuestionContent[] = []
  for (let i = 1; i <= count; i++) {
    list.push({
      question: `Question ${i} ?`,
      explanation: `Explication ${i}`,
      options: [{ label: 'Bonne', correct: true }, { label: 'Fausse A' }, { label: 'Fausse B' }],
    })
  }
  return list
}

/**
 * Cours HTML d'exemple + une leçon « quiz-cinq » (5 questions, chacune avec
 * une explication) pour tester le seuil de 80 %.
 */
export async function seedQuizCourse() {
  const content = sampleContent()
  const lessons = content[0].levels[0].lessons
  for (const [slug, count] of [['quiz-cinq', 5]] as const) {
    lessons.push({
      slug,
      kind: 'lecon',
      title: `QCM à ${count} questions`,
      steps: [{ type: 'explication', content: 'Texte' }],
      quiz: questions(count),
    })
  }
  await ContentSync.run('fr', content)
}

/**
 * Construit une soumission : les `wrongCount` premières questions reçoivent
 * une mauvaise réponse, les autres la bonne. Lit les bonnes réponses en base
 * (côté serveur), comme le ferait le correcteur.
 */
export async function buildAnswers(lessonId: number, wrongCount = 0) {
  const list = await QuizQuestion.query()
    .where('lesson_id', lessonId)
    .orderBy('position')
    .preload('options', (options) => options.orderBy('position'))

  const answers: { questionId: number; optionId: number }[] = []
  const correctOptionIds = new Map<number, number>()
  let index = 0
  for (const question of list) {
    let correctId = 0
    let wrongId = 0
    for (const option of question.options) {
      if (option.isCorrect) {
        correctId = option.id
      } else {
        wrongId = option.id
      }
    }
    correctOptionIds.set(question.id, correctId)

    let optionId = correctId
    if (index < wrongCount) {
      optionId = wrongId
    }
    answers.push({ questionId: question.id, optionId })
    index++
  }
  return { answers, correctOptionIds }
}

/**
 * Joue un QCM complet comme le front : démarrer, puis une réponse par
 * question, dans l'ordre. Renvoie la dernière réponse (celle qui porte le
 * résultat du QCM, dans `data.result`), ou la première réponse en erreur.
 */
export async function takeQuiz(browser: BrowserSession, lessonId: number, wrongCount = 0) {
  const { answers, correctOptionIds } = await buildAnswers(lessonId, wrongCount)
  const start = await browser.post(`/api/lessons/${lessonId}/quiz/start`)
  if (start.status() !== 201) {
    return { response: start, answers, correctOptionIds }
  }
  let response = start
  for (const answer of answers) {
    response = await browser.post(`/api/lessons/${lessonId}/quiz/answer`, answer)
    if (response.status() !== 200) {
      break
    }
  }
  return { response, answers, correctOptionIds }
}
