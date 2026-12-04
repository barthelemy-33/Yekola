import vine from '@vinejs/vine'
import { LANGUAGES } from '#types/content'

/**
 * Langue demandée par un visiteur : ?language=fr|en (fr par défaut).
 */
export const catalogueQueryValidator = vine.create({
  language: vine.enum(LANGUAGES).optional(),
})
