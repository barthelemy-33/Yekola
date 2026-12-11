import vine from '@vinejs/vine'

/**
 * Réponse à une question du QCM. L'appartenance de la question à la leçon
 * et de la réponse à la question est vérifiée ensuite (answerQuestion).
 */
export const quizAnswerValidator = vine.create({
  questionId: vine.number().withoutDecimals().positive(),
  optionId: vine.number().withoutDecimals().positive(),
})
