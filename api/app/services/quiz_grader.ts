export type GradableQuestion = {
  id: number
  explanation: string | null
  options: { id: number; isCorrect: boolean }[]
}

/** Identifiant de la bonne réponse d'une question (0 si aucune, ce que le contenu interdit). */
export function correctOptionOf(question: GradableQuestion): number {
  for (const option of question.options) {
    if (option.isCorrect) {
      return option.id
    }
  }
  return 0
}

export type QuizAnswer = { questionId: number; optionId: number }

export type QuestionResult = {
  questionId: number
  correct: boolean
  explanation: string | null
  correctOptionId: number
}

export type QuizGrade = {
  passed: boolean
  score: number
  passScore: number
  correctCount: number
  total: number
  results: QuestionResult[]
}

/**
 * Corrige un QCM (fonction pure, sans base de données), à partir des
 * PREMIÈRES réponses de l'élève à chaque question.
 *
 * - score : pourcentage arrondi à l'entier inférieur ;
 * - réussite : comparaison exacte, sans arrondi (bonnes × 100 ≥ seuil × total) ;
 * - la bonne réponse de chaque question est donnée (l'élève l'a déjà vue
 *   après sa réponse, question par question).
 */
export function gradeQuiz(
  questions: GradableQuestion[],
  answers: QuizAnswer[],
  passScore: number
): QuizGrade {
  const chosen = new Map<number, number>()
  for (const answer of answers) {
    chosen.set(answer.questionId, answer.optionId)
  }

  let correctCount = 0
  const results: QuestionResult[] = []
  for (const question of questions) {
    const correctOptionId = correctOptionOf(question)
    const correct = chosen.get(question.id) === correctOptionId
    if (correct) {
      correctCount++
    }
    results.push({
      questionId: question.id,
      correct,
      explanation: question.explanation,
      correctOptionId,
    })
  }

  const total = questions.length
  const passed = total > 0 && correctCount * 100 >= passScore * total
  let score = 0
  if (total > 0) {
    score = Math.floor((correctCount * 100) / total)
  }

  return { passed, score, passScore, correctCount, total, results }
}
