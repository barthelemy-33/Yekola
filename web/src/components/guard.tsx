import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../lib/auth_context.tsx'
import { PATHS, redirectFor, type Access } from '../lib/redirects.ts'
import { NotFound } from '../pages/not_found.tsx'

/**
 * Garde d'un groupe de pages : redirige si l'élève n'a pas le droit d'y être
 * (visiteur sur une page protégée, élève connecté sur la page de connexion…).
 */
export function Guard({ access }: { access: Access }) {
  const { user, loggedOut } = useAuth()
  const location = useLocation()

  // Juste après « Déconnexion » : retour à l'accueil, pas à la connexion.
  if (!user && loggedOut && access !== 'guest') {
    return <Navigate to={PATHS.home} replace />
  }
  const target = redirectFor(access, user, location)
  if (target) {
    return <Navigate to={target} replace />
  }
  return <Outlet />
}

/**
 * Pages admin : un élève qui n'est pas admin voit « Page introuvable »,
 * sans même télécharger la page. Le serveur reste le seul juge (403).
 */
export function AdminOnly() {
  const { user } = useAuth()
  if (user?.role !== 'admin') {
    return <NotFound />
  }
  return <Outlet />
}
