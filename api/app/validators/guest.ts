import vine from '@vinejs/vine'
import { LANGUAGES } from '#types/content'
import { timezone } from '#validators/user'

/**
 * Création d'un invité : la langue choisie sur la landing (français par
 * défaut) et le fuseau du navigateur. Tout autre champ est ignoré.
 */
export const guestValidator = vine.create({
  locale: vine.enum(LANGUAGES).optional(),
  timezone: timezone().optional(),
})
