import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { api } from '../lib/api.ts'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { plural } from '../lib/plural.ts'
import { STREAK_GOALS, type Data, type StreakGoal, type User } from '../lib/types.ts'
import { useSubmit } from '../lib/use_submit.ts'
import { Alert } from './alert.tsx'
import { IconStreak } from './icons.tsx'
import { GOAL_ANCHOR } from './streak_card.tsx'

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col rounded-xl bg-surface-2 px-4 py-3">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-xl font-bold">{value}</dd>
    </div>
  )
}

/**
 * Profil d'un élève : série en cours, meilleure série, XP, et choix de
 * l'objectif de série (7, 14 ou 30 jours, ou aucun), enregistré par l'API.
 */
export function StreakSettings({ user }: { user: User }) {
  const { t, locale } = useI18n()
  const { updateUser } = useAuth()
  const { submitting, error, run } = useSubmit()
  const [saved, setSaved] = useState(false)
  const location = useLocation()
  const streak = user.streak
  const shown = streak !== null

  // Arrivée par « Choisir un objectif » (/profil#objectif) : on y descend
  useEffect(() => {
    if (shown && location.hash === `#${GOAL_ANCHOR}`) {
      document.getElementById(GOAL_ANCHOR)?.scrollIntoView({ block: 'start' })
    }
  }, [shown, location.hash])

  // Invité : le serveur n'envoie ni série ni XP
  if (!streak || user.xp === null) {
    return null
  }

  function days(count: number) {
    return t(`streak.days_${plural(locale, count)}`, { count })
  }

  async function choose(goal: StreakGoal | null) {
    setSaved(false)
    const ok = await run(async () => {
      const response = await api.put<Data<User>>('/account/profile', { streakGoal: goal })
      updateUser(response.data)
    })
    setSaved(ok)
  }

  const options: { value: StreakGoal | null; label: string }[] = [
    { value: null, label: t('profile.goal_none') },
  ]
  for (const goal of STREAK_GOALS) {
    options.push({ value: goal, label: days(goal) })
  }
  const buttons = []
  for (const option of options) {
    const active = option.value === streak.goal
    let style = 'border-border text-muted'
    if (active) {
      style = 'border-primary text-text'
    }
    buttons.push(
      <button
        key={String(option.value)}
        type="button"
        aria-pressed={active}
        disabled={submitting}
        onClick={() => choose(option.value)}
        className={`min-h-11 rounded-xl border-2 px-4 font-semibold ${style}`}
      >
        {option.label}
      </button>
    )
  }

  let notice = null
  if (saved) {
    notice = (
      <p role="status" className="text-sm text-success">
        {t('profile.goal_saved')}
      </p>
    )
  }

  return (
    <section className="flex flex-col gap-4">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <IconStreak className="size-6 text-combo" />
        {t('profile.streak_title')}
      </h2>
      <dl className="grid grid-cols-3 gap-2">
        <Stat label={t('profile.streak_now')} value={days(streak.count)} />
        <Stat label={t('profile.best')} value={days(streak.best)} />
        <Stat label={t('profile.xp')} value={t('xp.total', { xp: user.xp })} />
      </dl>
      <div id={GOAL_ANCHOR} className="flex scroll-mt-4 flex-col gap-2">
        <h3 className="font-bold">{t('profile.goal')}</h3>
        <p className="text-sm text-muted">{t('profile.goal_hint')}</p>
        <div role="group" aria-label={t('profile.goal')} className="flex flex-wrap gap-2">
          {buttons}
        </div>
        <Alert>{error}</Alert>
        {notice}
      </div>
    </section>
  )
}
