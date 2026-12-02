import User from '#models/user'
import limiter from '@adonisjs/limiter/services/main'
import testUtils from '@adonisjs/core/services/test_utils'
import type { Group } from '@japa/runner/core'

export const PASSWORD = 'motdepasse123'

/**
 * Chaque test tourne dans une transaction annulée à la fin, et repart
 * avec des compteurs de rate limiting vides.
 */
export function isolateEachTest(group: Group) {
  group.each.setup(() => testUtils.db().withGlobalTransaction())
  group.each.setup(() => limiter.clear())
}

export function createUser(email = 'awa@yekola.dev') {
  return User.create({ fullName: 'Awa Mbuyi', email, password: PASSWORD })
}

export function signupPayload(overrides: Record<string, unknown> = {}) {
  return {
    fullName: 'Awa Mbuyi',
    email: 'awa@yekola.dev',
    password: PASSWORD,
    passwordConfirmation: PASSWORD,
    ...overrides,
  }
}
