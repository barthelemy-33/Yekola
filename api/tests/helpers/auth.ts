import User from '#models/user'
import limiter from '@adonisjs/limiter/services/main'
import testUtils from '@adonisjs/core/services/test_utils'
import type { Group } from '@japa/runner/core'
import type { BrowserSession } from '#tests/helpers/browser_session'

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

/**
 * Connexion par le vrai parcours (token CSRF + POST /api/auth/login).
 */
export async function login(browser: BrowserSession, email = 'awa@yekola.dev') {
  await browser.fetchCsrfToken()
  const response = await browser.post('/api/auth/login', { email, password: PASSWORD })
  response.assertStatus(200)
  return response
}

/**
 * Crée un admin « à la main en base », comme en vrai.
 */
export async function createAdmin(email = 'admin@yekola.dev') {
  const user = await createUser(email)
  user.role = 'admin'
  await user.save()
  return user
}
