import { DateTime } from 'luxon'
import type { HttpContext } from '@adonisjs/core/http'
import { onboardingValidator } from '#validators/onboarding'
import OnboardingTransformer from '#transformers/onboarding_transformer'
import {
  ONBOARDING_DAILY_MINUTES,
  ONBOARDING_EXPERIENCES,
  ONBOARDING_GOALS,
  ONBOARDING_SOURCES,
} from '#types/onboarding'

export default class OnboardingController {
  /**
   * Réponses actuelles et valeurs acceptées pour chaque question :
   * le front n'a pas à recopier les listes.
   */
  async show({ auth, serialize }: HttpContext) {
    const user = auth.getUserOrFail()

    return serialize({
      answers: OnboardingTransformer.transform(user),
      choices: {
        goal: ONBOARDING_GOALS,
        experience: ONBOARDING_EXPERIENCES,
        dailyMinutes: ONBOARDING_DAILY_MINUTES,
        source: ONBOARDING_SOURCES,
      },
    })
  }

  /**
   * Enregistre les réponses (remplacement complet : un champ absent vaut null).
   * Corps vide {} = questions passées.
   * onboarding_completed_at est rempli au premier appel, puis garde sa date.
   */
  async update({ auth, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(onboardingValidator)
    const user = auth.getUserOrFail()

    user.merge({
      onboardingGoal: payload.goal ?? null,
      onboardingExperience: payload.experience ?? null,
      onboardingDailyMinutes: payload.dailyMinutes ?? null,
      onboardingSource: payload.source ?? null,
    })
    if (user.onboardingCompletedAt === null) {
      user.onboardingCompletedAt = DateTime.now()
    }
    await user.save()

    return serialize({ answers: OnboardingTransformer.transform(user) })
  }
}
