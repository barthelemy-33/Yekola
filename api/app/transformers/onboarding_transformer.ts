import type User from '#models/user'
import { BaseTransformer } from '@adonisjs/core/transformers'

/**
 * Réponses d'onboarding d'un utilisateur.
 */
export default class OnboardingTransformer extends BaseTransformer<User> {
  toObject() {
    return {
      goal: this.resource.onboardingGoal,
      experience: this.resource.onboardingExperience,
      dailyMinutes: this.resource.onboardingDailyMinutes,
      source: this.resource.onboardingSource,
      completedAt: this.resource.onboardingCompletedAt,
    }
  }
}
