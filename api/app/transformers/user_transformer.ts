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
      'onboardingCompletedAt',
      'createdAt',
    ])
    return {
      ...fields,
      isGuest: this.resource.isGuest,
      guestLessonsLeft: this.resource.guestLessonsLeft,
      emailVerified: this.resource.emailVerified,
      hasPassword: this.resource.hasPassword,
      googleLinked: this.resource.googleLinked,
    }
  }
}
