export type GradableQuestion = {
  id: number
  explanation: string | null
  options: { id: number; isCorrect: boolean }[]
}

export type QuizAnswer = { questionId: number; optionId: number }

export type QuestionResult = {
  questionId: number
  correct: boolean
  explanation: string | null
  /** Seulement si le QCM est réussi */
  correctOptionId?: number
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
 * Corrige un QCM (fonction pure, sans base de données).
 * Les réponses doivent déjà avoir été validées : une réponse par question,
 * chaque option appartenant à sa question.
 *
 * - score : pourcentage arrondi à l'entier inférieur ;
 * - réussite : comparaison exacte, sans arrondi (bonnes × 100 ≥ seuil × total) ;
 * - réussite : la bonne réponse de CHAQUE question est révélée ;
 * - échec : seulement bon/faux et l'explication, aucune bonne réponse révélée.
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
  const correctOptions = new Map<number, number>()
  const results: QuestionResult[] = []
  for (const question of questions) {
    let correctOptionId = 0
    for (const option of question.options) {
      if (option.isCorrect) {
        correctOptionId = option.id
      }
    }
    correctOptions.set(question.id, correctOptionId)

    const correct = chosen.get(question.id) === correctOptionId
    if (correct) {
      correctCount++
    }
    results.push({ questionId: question.id, correct, explanation: question.explanation })
  }

  const total = questions.length
  const passed = total > 0 && correctCount * 100 >= passScore * total
  let score = 0
  if (total > 0) {
    score = Math.floor((correctCount * 100) / total)
  }

  if (passed) {
    for (const result of results) {
      result.correctOptionId = correctOptions.get(result.questionId)
    }
  }

  return { passed, score, passScore, correctCount, total, results }
}

/**
 * Vérifie que les réponses correspondent exactement aux questions :
 * une réponse par question, ni plus ni moins, et chaque option appartient
 * à sa question. Renvoie la liste des erreurs (vide si tout va bien).
 */
export function checkAnswers(questions: GradableQuestion[], answers: QuizAnswer[]) {
  const errors: { field: string; rule: string; message: string }[] = []
  const optionsByQuestion = new Map<number, Set<number>>()
  for (const question of questions) {
    const ids = new Set<number>()
    for (const option of question.options) {
      ids.add(option.id)
    }
    optionsByQuestion.set(question.id, ids)
  }

  const answered = new Set<number>()
  let index = 0
  for (const answer of answers) {
    const field = `answers.${index}`
    index++
    const options = optionsByQuestion.get(answer.questionId)
    if (!options) {
      errors.push({ field, rule: 'quiz.unknownQuestion', message: 'Question not in this lesson' })
      continue
    }
    if (answered.has(answer.questionId)) {
      errors.push({ field, rule: 'quiz.duplicateQuestion', message: 'Question answered twice' })
      continue
    }
    answered.add(answer.questionId)
    if (!options.has(answer.optionId)) {
      errors.push({ field, rule: 'quiz.unknownOption', message: 'Option not in this question' })
    }
  }

  for (const question of questions) {
    if (!answered.has(question.id)) {
      errors.push({
        field: 'answers',
        rule: 'quiz.missingAnswer',
        message: `Question ${question.id} has no answer`,
      })
    }
  }

  return errors
}
