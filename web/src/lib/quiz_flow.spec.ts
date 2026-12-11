import { describe, expect, test } from 'vitest'
import { isFinished, isRetry, nextQuestion, recordAnswer, startFlow } from './quiz_flow.ts'
import type { AnswerResult, QuizResult } from './types.ts'

const RESULT = { passed: false, score: 66 } as QuizResult

function answer(questionId: number, correct: boolean, result: QuizResult | null = null) {
  return {
    questionId,
    correct,
    correctOptionId: questionId * 10,
    explanation: `Explication ${questionId}`,
    counted: true,
    remaining: 0,
    result,
  } satisfies AnswerResult
}

describe('déroulé du QCM', () => {
  test('une question ratée revient à la fin, jusqu’à ce qu’elle soit juste', () => {
    let flow = startFlow([1, 2, 3])
    flow = nextQuestion(recordAnswer(flow, 11, answer(1, false)))
    expect(flow.queue).toEqual([2, 3, 1])
    flow = nextQuestion(recordAnswer(flow, 20, answer(2, true)))
    flow = nextQuestion(recordAnswer(flow, 30, answer(3, true, RESULT)))
    expect(flow.queue).toEqual([1])
    expect(isRetry(flow)).toBe(true)
    expect(isFinished(flow)).toBe(false)

    // Encore raté en reprise : revient encore.
    flow = nextQuestion(recordAnswer(flow, 12, { ...answer(1, false), counted: false }))
    expect(flow.queue).toEqual([1])
    flow = nextQuestion(recordAnswer(flow, 10, { ...answer(1, true), counted: false }))
    expect(flow.queue).toEqual([])
    expect(isFinished(flow)).toBe(true)
    expect(flow.answers).toBe(5)
  })

  test('seule la première réponse est gardée pour « Revoir mes réponses »', () => {
    let flow = startFlow([1])
    flow = recordAnswer(flow, 11, answer(1, false))
    flow = recordAnswer(flow, 10, answer(1, true))
    expect(flow.firstAnswers[1]).toEqual({
      optionId: 11,
      correct: false,
      correctOptionId: 10,
      explanation: 'Explication 1',
    })
    expect(flow.resolved).toEqual([1])
  })

  test('le résultat du serveur est gardé, une reprise ne le remplace pas', () => {
    let flow = startFlow([1, 2])
    flow = nextQuestion(recordAnswer(flow, 11, answer(1, false)))
    flow = nextQuestion(recordAnswer(flow, 20, answer(2, true, RESULT)))
    expect(flow.result).toBe(RESULT)
    const other = { passed: true, score: 100 } as QuizResult
    flow = recordAnswer(flow, 10, { ...answer(1, true, other), counted: false })
    expect(flow.result).toBe(RESULT)
  })

  test('première question : pas une reprise ; file vide : rien ne bouge', () => {
    const flow = startFlow([4])
    expect(isRetry(flow)).toBe(false)
    const empty = startFlow([])
    expect(nextQuestion(empty)).toBe(empty)
    expect(isFinished(empty)).toBe(false)
  })

  test('une question réussie deux fois n’est comptée qu’une fois', () => {
    let flow = startFlow([1])
    flow = recordAnswer(flow, 10, answer(1, true))
    flow = recordAnswer(flow, 10, answer(1, true))
    expect(flow.resolved).toEqual([1])
  })

  test('combo : +1 par bonne réponse (reprises comprises), zéro après une erreur', () => {
    let flow = startFlow([1, 2, 3])
    expect(flow.streak).toBe(0)
    flow = recordAnswer(flow, 10, answer(1, true))
    flow = recordAnswer(nextQuestion(flow), 20, answer(2, true))
    expect(flow.streak).toBe(2)
    flow = recordAnswer(nextQuestion(flow), 31, answer(3, false))
    expect(flow.streak).toBe(0)
    flow = recordAnswer(nextQuestion(flow), 30, answer(3, true))
    expect(flow.streak).toBe(1)
  })
})
