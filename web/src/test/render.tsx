import type { ReactNode } from 'react'
import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'
import { I18nProvider } from '../lib/i18n_context.tsx'
import { ThemeProvider } from '../lib/theme_context.tsx'
import { AuthProvider } from '../lib/auth_context.tsx'
import type { User } from '../lib/types.ts'

interface Options {
  /** Élève connecté, ou null pour un visiteur (par défaut). */
  user?: User | null
  /** Vrai : l'app demande la session à l'API, comme au vrai démarrage. */
  fetchSession?: boolean
}

function providers(user: User | null | undefined) {
  return function Providers({ children }: { children: ReactNode }) {
    return (
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider initialUser={user}>{children}</AuthProvider>
        </I18nProvider>
      </ThemeProvider>
    )
  }
}

function sessionOf(options: Options): User | null | undefined {
  if (options.fetchSession) {
    return undefined
  }
  return options.user ?? null
}

/** Rendu avec les mêmes fournisseurs que l'app (thème, langue, session), gardés au rerender. */
export function renderWithProviders(ui: ReactNode, options: Options = {}) {
  return render(ui, { wrapper: providers(sessionOf(options)) })
}

/**
 * Rendu de vraies routes, à une adresse donnée (pour tester pages et redirections).
 * Renvoie aussi le routeur, pour lire l'adresse finale.
 */
export function renderRoutes(routes: RouteObject[], url: string, options: Options = {}) {
  const router = createMemoryRouter(routes, { initialEntries: [url] })
  const result = render(<RouterProvider router={router} />, {
    wrapper: providers(sessionOf(options)),
  })
  return { ...result, router }
}

/** Compte de test (modifiable champ par champ). */
export function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: 1,
    fullName: 'Mado Kabeya',
    email: 'mado@yekola.dev',
    role: 'user',
    locale: 'fr',
    onboardingCompletedAt: '2026-12-01T10:00:00.000Z',
    createdAt: '2026-12-01T09:00:00.000Z',
    emailVerified: true,
    hasPassword: true,
    googleLinked: false,
    isGuest: false,
    guestLessonsLeft: null,
    timezone: 'Africa/Kinshasa',
    xp: 0,
    streak: { count: 0, best: 0, goal: null, doneToday: false },
    avatar: null,
    ...overrides,
  }
}

/** Invité (« Continuer » sur l'accueil) : ni nom ni email, 2 leçons d'essai. */
export function makeGuest(overrides: Partial<User> = {}): User {
  return makeUser({
    id: 50,
    fullName: null,
    email: null,
    emailVerified: false,
    hasPassword: false,
    isGuest: true,
    guestLessonsLeft: 2,
    xp: null,
    streak: null,
    ...overrides,
  })
}
