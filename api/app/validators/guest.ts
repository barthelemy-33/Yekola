import vine from '@vinejs/vine'
import { LANGUAGES } from '#types/content'

/**
 * Création d'un invité : seule la langue choisie sur la landing est lue
 * (français par défaut). Tout autre champ est ignoré.
 */
export const guestValidator = vine.create({
  locale: vine.enum(LANGUAGES).optional(),
})
