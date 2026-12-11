import { useI18n } from '../../lib/i18n_context.tsx'
import type { CoursePlan } from '../../lib/types.ts'
import { CourseBadge } from '../course_badge.tsx'

/** Barre de progression d'un cours (pourcentage annoncé aux lecteurs d'écran). */
export function ProgressBar({ percent, label }: { percent: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="h-3 w-full overflow-hidden rounded-full bg-surface-2"
    >
      <div className="h-full rounded-full bg-success" style={{ width: `${percent}%` }} />
    </div>
  )
}

/** Panneau de droite : progression du cours suivi et niveau en cours. */
export function ProgressCard({ plan }: { plan: CoursePlan }) {
  const { t } = useI18n()
  let current = null
  for (const level of plan.levels) {
    if (level.status === 'open') {
      current = <p className="text-muted">{t(`difficulty.${level.difficulty}`)}</p>
      break
    }
  }
  return (
    <section className="flex flex-col gap-3 rounded-2xl border-2 border-border bg-surface p-5">
      <h2 className="text-lg font-bold">{t('progress.title')}</h2>
      <div className="flex items-center gap-3">
        <CourseBadge icon={plan.icon} className="size-10" />
        <div>
          <p className="font-bold">{plan.title}</p>
          {current}
        </div>
      </div>
      <ProgressBar percent={plan.progress.percent} label={plan.title} />
      <p className="text-sm text-muted">
        {t('progress.percent', { percent: plan.progress.percent })}
      </p>
    </section>
  )
}
