import type { User } from './types.ts'

/** Pages de l'app (adresses en français, les mêmes dans les deux langues). */
export const PATHS = {
  home: '/',
  signup: '/inscription',
  login: '/connexion',
  forgot: '/mot-de-passe-oublie',
  google: '/google',
  onboarding: '/bienvenue',
  verifyEmail: '/verifier-email',
  learn: '/apprendre',
  catalogue: '/cours',
  course: '/cours/:slug',
  profile: '/profil',
  avatar: '/profil/avatar',
  settings: '/reglages',
  adminStats: '/admin/stats',
  lesson: '/lecons/:id',
  exercise: '/exercices/:id',
  privacy: '/confidentialite',
  terms: '/conditions',
} as const

export function coursePath(slug: string): string {
  return `/cours/${encodeURIComponent(slug)}`
}

export function lessonPath(id: number): string {
  return `/lecons/${id}`
}

export function exercisePath(id: number): string {
  return `/exercices/${id}`
}

/**
 * Adresse de retour après connexion (?suite=…) : seulement une page de l'app.
 * Refuse les adresses externes (« //site.com », « https:… ») et les barres
 * obliques inverses, pour qu'un lien piégé ne renvoie pas l'élève ailleurs.
 */
export function safeNext(value: string | null): string | null {
  if (!value) {
    return null
  }
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return null
  }
  return value
}

/** Où va un élève connecté : l'onboarding s'il ne l'a pas fini, sinon la suite ou son cours. */
export function homeFor(user: User, next: string | null = null): string {
  if (user.onboardingCompletedAt === null) {
    return PATHS.onboarding
  }
  const safe = safeNext(next)
  if (safe) {
    return safe
  }
  return PATHS.learn
}

export type Access = 'guest' | 'user' | 'onboarded' | 'open'

/**
 * Redirection à faire avant d'afficher une page, ou null pour l'afficher.
 * - guest : pages pour visiteurs (accueil, connexion…) ;
 * - user : pages d'un élève connecté (onboarding, vérification de l'email) ;
 * - onboarded : pages de l'app, après l'onboarding ;
 * - open : pages ouvertes aux visiteurs (catalogue, chemin d'un cours…) ;
 *   un élève connecté doit quand même avoir fini l'onboarding.
 */
export function redirectFor(
  access: Access,
  user: User | null,
  location: { pathname: string; search: string }
): string | null {
  if (access === 'guest') {
    if (!user) {
      return null
    }
    // Invité : il peut créer son profil ou se connecter (sa progression suit).
    // L'accueil le renvoie à son cours, comme un élève.
    if (user.isGuest && location.pathname !== PATHS.home) {
      return null
    }
    const next = new URLSearchParams(location.search).get('suite')
    return homeFor(user, next)
  }
  if (access === 'open' && !user) {
    return null
  }
  if (!user) {
    const here = location.pathname + location.search
    return `${PATHS.login}?suite=${encodeURIComponent(here)}`
  }
  if (access !== 'user' && user.onboardingCompletedAt === null) {
    return PATHS.onboarding
  }
  return null
}
