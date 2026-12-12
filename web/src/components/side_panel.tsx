import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { PATHS } from '../lib/redirects.ts'
import { useMediaQuery, WIDE_QUERY } from '../lib/use_media.ts'
import { buttonClass } from './button.tsx'
import { EmailBanner } from './email_banner.tsx'
import { StreakCard, StreakChip } from './streak_card.tsx'

/**
 * Page de l'app avec le panneau de droite (grand écran seulement).
 * Sur téléphone et tablette, le panneau n'est pas affiché du tout (pas de
 * contenu en double) : chaque page montre ce qu'il faut en haut
 * (MobileAccountCards).
 */
export function PageWithPanel({
  children,
  panel,
  wide = false,
}: {
  children: ReactNode
  panel: ReactNode
  wide?: boolean
}) {
  let column = 'max-w-[420px]'
  if (wide) {
    column = 'max-w-2xl'
  }
  const wideScreen = useMediaQuery(WIDE_QUERY)
  let aside = null
  if (wideScreen) {
    aside = (
      <aside className="sticky top-4 flex w-80 shrink-0 flex-col gap-4 self-start">{panel}</aside>
    )
  }
  return (
    <div className="mx-auto flex w-full max-w-6xl justify-center gap-8 px-4 pt-4 pb-10 xl:px-8">
      <main className={`flex w-full min-w-0 flex-col gap-5 ${column}`}>{children}</main>
      {aside}
    </div>
  )
}

/** Pour revenir ici après l'inscription ou la connexion. */
function useSuite(): string {
  const location = useLocation()
  return encodeURIComponent(location.pathname + location.search)
}

/** « Crée un profil pour garder ta progression » : Créer un compte / Se connecter. */
export function VisitorCard() {
  const { t } = useI18n()
  const suite = useSuite()
  return (
    <section className="flex flex-col gap-3 rounded-2xl border-2 border-border bg-surface p-5">
      <h2 className="text-lg font-bold">{t('visitor.title')}</h2>
      <p className="text-muted">{t('visitor.text')}</p>
      <Link to={`${PATHS.signup}?suite=${suite}`} className={buttonClass('primary')}>
        {t('visitor.signup')}
      </Link>
      <Link to={`${PATHS.login}?suite=${suite}`} className={buttonClass('secondary')}>
        {t('visitor.login')}
      </Link>
    </section>
  )
}

/**
 * Invité : « Ta progression n'est gardée que sur cet appareil » ;
 * Créer un profil (elle devient celle du compte) / Se connecter (elle y est ajoutée).
 */
export function GuestCard() {
  const { t } = useI18n()
  const suite = useSuite()
  return (
    <section className="flex flex-col gap-3 rounded-2xl border-2 border-accent bg-surface p-5">
      <h2 className="text-lg font-bold">{t('guest.title')}</h2>
      <p className="text-muted">{t('guest.text')}</p>
      <Link to={`${PATHS.signup}?suite=${suite}`} className={buttonClass('primary')}>
        {t('guest.signup')}
      </Link>
      <Link to={`${PATHS.login}?suite=${suite}`} className={buttonClass('secondary')}>
        {t('visitor.login')}
      </Link>
    </section>
  )
}

/**
 * Cartes du compte : visiteur, invité, ou pour un élève sa série (sauf
 * `streak={false}`, page qui la montre déjà) et « Vérifie ton email » tant
 * que ce n'est pas fait.
 */
export function AccountCards({ streak = true }: { streak?: boolean }) {
  const { user } = useAuth()
  if (!user) {
    return <VisitorCard />
  }
  if (user.isGuest) {
    return <GuestCard />
  }
  let streakCard = null
  if (streak) {
    streakCard = <StreakCard user={user} />
  }
  return (
    <>
      {streakCard}
      <EmailBanner />
    </>
  )
}

/** Haut de page sur téléphone et tablette : ce que le panneau montre sur grand écran. */
export function MobileAccountCards({
  visitor = true,
  streak = true,
}: {
  visitor?: boolean
  streak?: boolean
}) {
  const { user } = useAuth()
  const wideScreen = useMediaQuery(WIDE_QUERY)
  if (wideScreen) {
    return null
  }
  if (!user) {
    if (!visitor) {
      return null
    }
    return <VisitorCard />
  }
  if (user.isGuest) {
    return <GuestCard />
  }
  let streakChip = null
  if (streak) {
    streakChip = <StreakChip user={user} />
  }
  return (
    <>
      {streakChip}
      <EmailBanner />
    </>
  )
}
