import vine from '@vinejs/vine'
import {
  ONBOARDING_DAILY_MINUTES,
  ONBOARDING_EXPERIENCES,
  ONBOARDING_GOALS,
  ONBOARDING_SOURCES,
} from '#types/onboarding'

/**
 * Les 4 réponses sont facultatives (absentes ou null).
 * Un corps vide {} signifie « l'utilisateur a passé les questions ».
 * Seuls ces 4 champs sont lus : tout autre champ (role, locale…) est ignoré.
 */
export const onboardingValidator = vine.create({
  goal: vine.enum(ONBOARDING_GOALS).nullable().optional(),
  experience: vine.enum(ONBOARDING_EXPERIENCES).nullable().optional(),
  dailyMinutes: vine.enum(ONBOARDING_DAILY_MINUTES).nullable().optional(),
  source: vine.enum(ONBOARDING_SOURCES).nullable().optional(),
})
