import QuizQuestion from '#models/quiz_question'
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
 * Cours HTML d'exemple + deux leçons pour tester les seuils :
 * « quiz-cinq » (5 questions) et « quiz-quatre » (4 questions).
 */
export async function seedQuizCourse() {
  const content = sampleContent()
  const lessons = content[0].levels[0].lessons
  for (const [slug, count] of [
    ['quiz-cinq', 5],
    ['quiz-quatre', 4],
  ] as const) {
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
