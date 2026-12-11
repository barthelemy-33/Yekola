import type { AnswerResult, QuizResult } from './types.ts'

/**
 * Déroulé du QCM côté écran (calcul pur). Le serveur reste le seul juge :
 * il corrige chaque réponse et calcule le score sur les premières réponses.
 * Ici, on ne fait que l'ordre de passage :
 * - les questions passent une par une ;
 * - une question ratée revient à la fin, jusqu'à ce qu'elle soit juste ;
 * - le résultat du serveur est gardé dès qu'il arrive (fin du premier passage).
 */

export interface FirstAnswer {
  optionId: number
  correct: boolean
  correctOptionId: number
  explanation: string | null
}

export interface QuizFlow {
  /** Questions à passer, la première est à l'écran. */
  queue: number[]
  /** Première réponse de chaque question (celle qui compte), pour « Revoir mes réponses ». */
  firstAnswers: Record<number, FirstAnswer>
  /** Questions réussies (au premier passage ou en reprise). */
  resolved: number[]
  /** Nombre de réponses données (pour varier les messages). */
  answers: number
  /** Bonnes réponses de suite (combo), reprises comprises ; zéro après une erreur. */
  streak: number
  result: QuizResult | null
}

export function startFlow(questionIds: number[]): QuizFlow {
  return {
    queue: [...questionIds],
    firstAnswers: {},
    resolved: [],
    answers: 0,
    streak: 0,
    result: null,
  }
}

/** Vrai si la question à l'écran est une reprise (déjà répondue une fois). */
export function isRetry(flow: QuizFlow): boolean {
  const current = flow.queue[0]
  return current !== undefined && current in flow.firstAnswers
}

/** Enregistre la correction du serveur pour la question à l'écran. */
export function recordAnswer(flow: QuizFlow, optionId: number, answer: AnswerResult): QuizFlow {
  const firstAnswers = { ...flow.firstAnswers }
  let result = flow.result
  if (!(answer.questionId in firstAnswers)) {
    firstAnswers[answer.questionId] = {
      optionId,
      correct: answer.correct,
      correctOptionId: answer.correctOptionId,
      explanation: answer.explanation,
    }
    // Le résultat n'arrive qu'une fois : avec la dernière première réponse.
    if (answer.result) {
      result = answer.result
    }
  }
  let resolved = flow.resolved
  if (answer.correct && !resolved.includes(answer.questionId)) {
    resolved = [...resolved, answer.questionId]
  }
  let streak = 0
  if (answer.correct) {
    streak = flow.streak + 1
  }
  return { ...flow, firstAnswers, resolved, result, answers: flow.answers + 1, streak }
}

/** Passe à la question suivante ; une question pas encore réussie revient à la fin. */
export function nextQuestion(flow: QuizFlow): QuizFlow {
  const [current, ...rest] = flow.queue
  if (current === undefined) {
    return flow
  }
  if (!flow.resolved.includes(current)) {
    rest.push(current)
  }
  return { ...flow, queue: rest }
}

/** Le QCM est fini : toutes les questions réussies et le résultat reçu. */
export function isFinished(flow: QuizFlow): boolean {
  return flow.queue.length === 0 && flow.result !== null
}
