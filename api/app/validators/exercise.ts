import vine from '@vinejs/vine'
import { EXERCISE_LIMITS } from '#services/exercises/limits'

/**
 * Code soumis par l'élève : 20 000 caractères au maximum.
 */
export const exerciseSubmissionValidator = vine.create({
  code: vine.string().maxLength(EXERCISE_LIMITS.codeMaxLength),
})
