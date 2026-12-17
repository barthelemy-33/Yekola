import type User from '#models/user'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class UserTransformer extends BaseTransformer<User> {
  toObject() {
    const fields = this.pick(this.resource, [
      'id',
      'fullName',
      'email',
      'role',
      'locale',
      'timezone',
      'onboardingCompletedAt',
      'createdAt',
    ])
    return {
      ...fields,
      isGuest: this.resource.isGuest,
      guestLessonsLeft: this.resource.guestLessonsLeft,
      xp: this.resource.xp,
      streak: this.resource.streak,
      emailVerified: this.resource.emailVerified,
      hasPassword: this.resource.hasPassword,
      googleLinked: this.resource.googleLinked,
      // null : initiale dans un cercle (toujours null pour un invité)
      avatar: this.resource.avatar ?? null,
    }
  }
}
