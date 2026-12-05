import vine from '@vinejs/vine'

/**
 * Forme de la soumission d'un QCM. La correspondance avec les questions
 * de la leçon (une réponse par question…) est vérifiée ensuite par
 * checkAnswers().
 */
export const quizSubmissionValidator = vine.create({
  answers: vine
    .array(
      vine.object({
        questionId: vine.number().withoutDecimals().positive(),
        optionId: vine.number().withoutDecimals().positive(),
      })
    )
    .minLength(1),
})
