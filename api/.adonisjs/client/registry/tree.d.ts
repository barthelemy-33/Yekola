/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  csrf: typeof routes['csrf']
  auth: {
    signup: typeof routes['auth.signup']
    login: typeof routes['auth.login']
    logout: typeof routes['auth.logout']
    me: typeof routes['auth.me']
  }
  account: {
    locale: typeof routes['account.locale']
  }
  onboarding: {
    show: typeof routes['onboarding.show']
    update: typeof routes['onboarding.update']
  }
  admin: {
    stats: typeof routes['admin.stats']
  }
}
