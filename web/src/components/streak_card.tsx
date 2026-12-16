import { Link } from 'react-router'
import { useI18n } from '../lib/i18n_context.tsx'
import { plural } from '../lib/plural.ts'
import { PATHS } from '../lib/redirects.ts'
import type { User } from '../lib/types.ts'
import { IconStreak, IconXp } from './icons.tsx'

/** Lien vers le choix de l'objectif, dans le profil. */
export const GOAL_ANCHOR = 'objectif'

/** Jauge vers l'objectif de série (jours faits sur l'objectif, objectif pas encore atteint). */
export function GoalBar({ count, goal, label }: { count: number; goal: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={goal}
      aria-valuenow={count}
      className="h-3 w-full overflow-hidden rounded-full bg-surface-2"
    >
      <div
        className="h-full rounded-full bg-combo"
        style={{ width: `${Math.round((count * 100) / goal)}%` }}
      />
    </div>
  )
}

/**
 * Carte « Ma série » (panneau de droite) : jours de suite, journée faite ou
 * pas, XP, objectif. Rien pour un invité (le serveur n'en envoie pas).
 */
export function StreakCard({ user }: { user: User }) {
  const { t, locale } = useI18n()
  const streak = user.streak
  // Invité : le serveur n'envoie ni série ni XP
  if (!streak || user.xp === null) {
    return null
  }

  let status = t('streak.start')
  if (streak.doneToday) {
    status = t('streak.done_today')
  } else if (streak.count > 0) {
    status = t('streak.keep')
  }

  const goalLink = `${PATHS.profile}#${GOAL_ANCHOR}`
  let goal = (
    <Link to={goalLink} className="font-bold text-link underline">
      {t('streak.choose_goal')}
    </Link>
  )
  if (streak.goal !== null && streak.count >= streak.goal) {
    goal = (
      <div className="flex flex-col gap-1">
        <p className="font-bold">{t('streak.goal_reached', { goal: streak.goal })}</p>
        <Link to={goalLink} className="font-bold text-link underline">
          {t('streak.new_goal')}
        </Link>
      </div>
    )
  } else if (streak.goal !== null) {
    const label = t('streak.goal_progress', { count: streak.count, goal: streak.goal })
    goal = (
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted">{label}</p>
        <GoalBar count={streak.count} goal={streak.goal} label={label} />
      </div>
    )
  }

  let iconTone = 'text-locked'
  if (streak.count > 0) {
    iconTone = 'text-combo'
  }

  return (
    <section
      aria-labelledby="streak-card"
      className="flex flex-col gap-3 rounded-2xl border-2 border-border bg-surface p-5"
    >
      <h2 id="streak-card" className="sr-only">
        {t('streak.title')}
      </h2>
      <div className="flex items-center gap-3">
        <IconStreak className={`size-9 shrink-0 ${iconTone}`} active={streak.count > 0} />
        <div className="flex flex-col">
          <p className="text-lg font-bold">
            {t(`streak.in_row_${plural(locale, streak.count)}`, { count: streak.count })}
          </p>
          <p className="text-sm text-muted">{status}</p>
        </div>
      </div>
      <p className="flex items-center gap-2 font-bold">
        <IconXp className="size-5 text-primary" />
        {t('xp.total', { xp: user.xp })}
      </p>
      {goal}
    </section>
  )
}

/** Haut de page sur téléphone : série et XP sur une ligne, vers le profil. */
export function StreakChip({ user }: { user: User }) {
  const { t, locale } = useI18n()
  const streak = user.streak
  // Invité : le serveur n'envoie ni série ni XP
  if (!streak || user.xp === null) {
    return null
  }
  const days = t(`streak.days_${plural(locale, streak.count)}`, { count: streak.count })
  let iconTone = 'text-locked'
  if (streak.count > 0) {
    iconTone = 'text-combo'
  }
  return (
    <Link
      to={PATHS.profile}
      aria-label={t('streak.chip_label', { days, xp: user.xp })}
      className="flex items-center gap-2 self-start rounded-full border-2 border-border bg-surface px-4 py-2 font-bold"
    >
      <IconStreak className={`size-5 ${iconTone}`} active={streak.count > 0} />
      <span aria-hidden="true">{t('streak.chip', { days, xp: user.xp })}</span>
    </Link>
  )
}
