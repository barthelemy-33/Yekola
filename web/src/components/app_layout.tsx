import type { ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { myCourseHref } from '../lib/my_course.ts'
import { PATHS } from '../lib/redirects.ts'
import { IconCourses, IconPath, IconStats, IconUser } from './icons.tsx'
import { Logo } from './logo.tsx'
import { UserAvatar } from './avatar/user_avatar.tsx'

/**
 * Cadre de l'app (docs/design.md, section 6) :
 * - téléphone : barre de navigation en bas (56 px + marge des téléphones à encoche) ;
 * - tablette (≥ 768 px) : menu étroit à gauche ;
 * - grand écran (≥ 1200 px) : menu à gauche avec le logo ; les pages
 *   ajoutent le panneau de droite (PageWithPanel).
 */
const ITEM =
  'flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold ' +
  'md:flex-none md:py-3 xl:flex-row xl:justify-start xl:gap-3 xl:px-4 xl:text-base'

function itemClass(active: boolean): string {
  if (active) {
    return `${ITEM} bg-surface-2 text-primary`
  }
  return `${ITEM} text-muted`
}

function NavItem({
  to,
  active,
  icon,
  label,
}: {
  to: string
  active: boolean
  icon: ReactNode
  label: string
}) {
  let current: 'page' | undefined = undefined
  if (active) {
    current = 'page'
  }
  return (
    <li className="flex flex-1 md:flex-none">
      <NavLink to={to} aria-current={current} className={itemClass(active)}>
        {icon}
        <span>{label}</span>
      </NavLink>
    </li>
  )
}

/** « Mon cours » : /apprendre et le chemin d'un cours ; « Cours » : le catalogue. */
export function activeEntry(pathname: string): 'learn' | 'catalogue' | 'profile' | 'stats' | null {
  if (pathname === PATHS.learn || pathname.startsWith(`${PATHS.catalogue}/`)) {
    return 'learn'
  }
  if (pathname === PATHS.catalogue) {
    return 'catalogue'
  }
  if (pathname === PATHS.profile || pathname === PATHS.avatar) {
    return 'profile'
  }
  if (pathname === PATHS.adminStats) {
    return 'stats'
  }
  return null
}

export function AppLayout() {
  const { t } = useI18n()
  const { user } = useAuth()
  const { pathname } = useLocation()
  const active = activeEntry(pathname)

  // « Stats » : seulement pour l'admin (le serveur refuse les autres de toute façon)
  let stats = null
  if (user?.role === 'admin') {
    stats = (
      <NavItem
        to={PATHS.adminStats}
        active={active === 'stats'}
        icon={<IconStats className="size-6" />}
        label={t('nav.stats')}
      />
    )
  }

  // Profil : l'avatar de l'élève (ou son initiale) ; invité ou visiteur : l'icône
  let profileIcon = <IconUser className="size-6" />
  if (user && !user.isGuest) {
    profileIcon = <UserAvatar user={user} className="size-7 text-sm" />
  }

  return (
    <div className="min-h-dvh pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0 md:pl-24 xl:pl-60">
      <nav
        aria-label={t('nav.label')}
        className={
          'fixed inset-x-0 bottom-0 z-40 border-t-2 border-border bg-surface ' +
          'pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-24 md:border-t-0 ' +
          'md:border-r-2 md:pb-0 xl:w-60'
        }
      >
        <Link to={myCourseHref(user)} className="hidden px-6 pt-6 pb-4 xl:block">
          <Logo className="h-9" />
        </Link>
        <ul className="flex h-14 gap-1 px-2 py-1 md:h-auto md:flex-col md:gap-2 md:pt-6 xl:pt-2">
          <NavItem
            to={myCourseHref(user)}
            active={active === 'learn'}
            icon={<IconPath className="size-6" />}
            label={t('nav.learn')}
          />
          <NavItem
            to={PATHS.catalogue}
            active={active === 'catalogue'}
            icon={<IconCourses className="size-6" />}
            label={t('nav.catalogue')}
          />
          <NavItem
            to={PATHS.profile}
            active={active === 'profile'}
            icon={profileIcon}
            label={t('nav.profile')}
          />
          {stats}
        </ul>
      </nav>
      <Outlet />
    </div>
  )
}
