import { Link } from 'react-router'
import { useI18n } from '../../lib/i18n_context.tsx'
import { plural } from '../../lib/plural.ts'
import { PATHS } from '../../lib/redirects.ts'
import type { Rewards } from '../../lib/types.ts'
import { IconStreak, IconXp } from '../icons.tsx'
import { GOAL_ANCHOR } from '../streak_card.tsx'
import { useCountUp } from './effects.tsx'

/**
 * Récompenses de fin de leçon réussie, telles que le serveur les a
 * calculées : XP gagnés (qui montent), série du jour, objectif atteint.
 * Jamais pour un invité (le serveur n'en envoie pas).
 */
export function RewardsBlock({
  rewards,
  noneText,
}: {
  rewards: Rewards
  /** Texte quand rien n'est gagné (révision ou exercice déjà compté aujourd'hui). */
  noneText?: string
}) {
  const { t, locale } = useI18n()
  const shownXp = useCountUp(rewards.xpGained)
  const streak = rewards.streak
  const form = plural(locale, streak.count)

  let xp = (
    <p className="text-sm text-muted" data-testid="xp-gained">
      {noneText ?? t('end.xp_none')}
    </p>
  )
  if (rewards.xpGained > 0) {
    xp = (
      <p
        className="flex items-center gap-2 rounded-full bg-surface-2 px-4 py-2 text-xl font-bold"
        data-testid="xp-gained"
      >
        <span className="sr-only">{t('end.xp_sr', { xp: rewards.xpGained })}</span>
        <IconXp className="size-6 text-primary" />
        <span aria-hidden="true" className="tabular-nums">
          {t('end.xp_gained', { xp: shownXp })}
        </span>
      </p>
    )
  }

  let line = t(`end.streak_kept_${form}`, { count: streak.count })
  let pop = ''
  if (streak.extended) {
    line = t(`end.streak_extended_${form}`, { count: streak.count })
    pop = 'streak-pop'
  }

  let goal = null
  if (streak.goalReached && streak.goal !== null) {
    goal = (
      <section
        aria-labelledby="goal-reached"
        className="flex flex-col items-center gap-2 rounded-2xl border-2 border-accent bg-surface p-4"
      >
        <h2 id="goal-reached" className="text-lg font-bold">
          {t('end.goal_reached', { goal: streak.goal })}
        </h2>
        <Link to={`${PATHS.profile}#${GOAL_ANCHOR}`} className="font-bold text-link underline">
          {t('streak.new_goal')}
        </Link>
      </section>
    )
  }

  return (
    <div className="flex flex-col items-center gap-3" data-testid="rewards">
      {xp}
      <p className="flex items-center gap-2 font-bold">
        <IconStreak className={`size-7 text-combo ${pop}`} />
        {line}
      </p>
      {goal}
    </div>
  )
}
