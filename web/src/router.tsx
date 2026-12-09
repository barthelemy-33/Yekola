import type { RouteObject } from 'react-router'
import { RootLayout } from './components/root_layout.tsx'
import { RouteError } from './components/route_error.tsx'
import Home from './pages/home.tsx'
import { NotFound } from './pages/not_found.tsx'

/** Les pages autres que l'accueil sont chargées à la demande (premier chargement léger). */
const children: RouteObject[] = [
  { index: true, Component: Home },
  { path: 'login', lazy: async () => ({ Component: (await import('./pages/login.tsx')).default }) },
]

// Page Démo : en développement seulement, absente du build de production.
if (import.meta.env.DEV) {
  const demo = async () => ({ Component: (await import('./pages/demo.tsx')).default })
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
  { path: '/', Component: RootLayout, errorElement: <RouteError />, children },
]
