import type { ComponentType } from 'react'
import type { RouteObject } from 'react-router'
import { RootLayout } from './components/root_layout.tsx'
import { RouteError } from './components/route_error.tsx'
import { AdminOnly, Guard } from './components/guard.tsx'
import { AppLayout } from './components/app_layout.tsx'
import { PATHS } from './lib/redirects.ts'
import Home from './pages/home.tsx'
import { NotFound } from './pages/not_found.tsx'

/** Page chargée à la demande (premier chargement léger). */
function page(load: () => Promise<{ default: ComponentType }>) {
  return async () => ({ Component: (await load()).default })
}

/** Visiteurs seulement : un élève connecté est renvoyé vers son cours. */
const guestPages: RouteObject[] = [
  { index: true, Component: Home },
  { path: PATHS.signup, lazy: page(() => import('./pages/signup.tsx')) },
  { path: PATHS.login, lazy: page(() => import('./pages/login.tsx')) },
]

/** Élève connecté, même avant l'onboarding. */
const userPages: RouteObject[] = [
  { path: PATHS.onboarding, lazy: page(() => import('./pages/onboarding.tsx')) },
  { path: PATHS.verifyEmail, lazy: page(() => import('./pages/verify_email.tsx')) },
]

/** L'app, après l'onboarding : « Mon cours ». */
const appPages: RouteObject[] = [
  { path: PATHS.learn, lazy: page(() => import('./pages/learn.tsx')) },
  { path: PATHS.settings, lazy: page(() => import('./pages/settings.tsx')) },
  { path: PATHS.avatar, lazy: page(() => import('./pages/avatar.tsx')) },
  {
    element: <AdminOnly />,
    children: [{ path: PATHS.adminStats, lazy: page(() => import('./pages/admin_stats.tsx')) }],
  },
]

/**
 * Ouvertes aux visiteurs (aperçu, futur parcours d'entrée) ; un élève connecté
 * doit avoir fini l'onboarding.
 */
const openPages: RouteObject[] = [
  { path: PATHS.catalogue, lazy: page(() => import('./pages/catalogue.tsx')) },
  { path: PATHS.course, lazy: page(() => import('./pages/course.tsx')) },
  { path: PATHS.profile, lazy: page(() => import('./pages/profile.tsx')) },
]

/** Leçon et exercice : plein écran, sans barre de navigation. */
const fullScreenPages: RouteObject[] = [
  { path: PATHS.lesson, lazy: page(() => import('./pages/lesson.tsx')) },
  { path: PATHS.exercise, lazy: page(() => import('./pages/exercise.tsx')) },
]

const children: RouteObject[] = [
  { element: <Guard access="guest" />, children: guestPages },
  { element: <Guard access="user" />, children: userPages },
  {
    element: <Guard access="onboarded" />,
    children: [{ element: <AppLayout />, children: appPages }],
  },
  {
    element: <Guard access="open" />,
    children: [
      { element: <AppLayout />, children: openPages },
      ...fullScreenPages,
      // Aussi quand on est connecté : créer ou changer son mot de passe par code
      { path: PATHS.forgot, lazy: page(() => import('./pages/forgot_password.tsx')) },
    ],
  },
  // Retour de Google : ouvert à tous (connexion ou liaison d'un compte).
  { path: PATHS.google, lazy: page(() => import('./pages/google_callback.tsx')) },
  // Confidentialité et Conditions : ouvertes à tous, connecté ou non.
  {
    path: PATHS.privacy,
    lazy: async () => ({ Component: (await import('./pages/legal.tsx')).PrivacyPage }),
  },
  {
    path: PATHS.terms,
    lazy: async () => ({ Component: (await import('./pages/legal.tsx')).TermsPage }),
  },
]

// Page Démo : en développement seulement, absente du build de production.
if (import.meta.env.DEV) {
  const demo = page(() => import('./pages/demo.tsx'))
  children.push({ path: 'demo', lazy: demo })
  // Même page, avec 1,5 s d'attente : pour voir la barre de progression.
  children.push({
    path: 'demo/lent',
    lazy: demo,
    loader: () => new Promise((resolve) => window.setTimeout(() => resolve(null), 1500)),
  })
}

children.push({ path: '*', Component: NotFound })

export const routes: RouteObject[] = [
  {
    path: '/',
    Component: RootLayout,
    // Premier chargement d'une page à la demande : l'écran de démarrage la couvre déjà.
    HydrateFallback: () => null,
    errorElement: <RouteError />,
    children,
  },
]
