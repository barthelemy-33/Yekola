import type { Locale } from '../i18n/types.ts'

/** Compte renvoyé par l'API (UserTransformer), dans `data`. */
export interface User {
  id: number
  fullName: string
  email: string
  role: 'user' | 'admin'
  locale: Locale
  onboardingCompletedAt: string | null
  createdAt: string
  emailVerified: boolean
  hasPassword: boolean
  googleLinked: boolean
}

/** Enveloppe des réponses de l'API (serialize). */
export interface Data<T> {
  data: T
}
