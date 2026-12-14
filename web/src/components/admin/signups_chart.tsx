import { useState } from 'react'
import { useI18n } from '../../lib/i18n_context.tsx'
import { shortDate, summarize, type AdminStats, type Bar } from '../../lib/admin_stats.ts'
import { Choices } from '../effects_switch.tsx'
import { StatsCard } from './stats_card.tsx'

type Period = 'days' | 'weeks'

const HEIGHT = 60
const STEP = 10
const WIDTH = 8

/**
 * Barres verticales en SVG (pas de bibliothèque) : une par jour ou par
 * semaine, la plus haute touche le haut. Un jour à 0 garde un trait, pour
 * qu'on voie qu'il existe.
 */
export function BarChart({ bars, label }: { bars: Bar[]; label: string }) {
  const { locale } = useI18n()
  let max = 0
  for (const bar of bars) {
    if (bar.count > max) {
      max = bar.count
    }
  }
  const rects = []
  for (let index = 0; index < bars.length; index++) {
    const bar = bars[index]
    if (!bar) {
      continue
    }
    let height = 1
    if (max > 0 && bar.count > 0) {
      height = Math.max(2, (bar.count / max) * HEIGHT)
    }
    rects.push(
      <rect
        key={bar.date}
        data-count={bar.count}
        x={index * STEP + (STEP - WIDTH) / 2}
        y={HEIGHT - height}
        width={WIDTH}
        height={height}
        rx={1.5}
      >
        <title>{`${shortDate(bar.date, locale)} : ${bar.count}`}</title>
      </rect>
    )
  }
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${bars.length * STEP} ${HEIGHT}`}
      preserveAspectRatio="none"
      className="h-32 w-full fill-current text-primary"
    >
      {rects}
    </svg>
  )
}

/** Inscriptions : 30 jours ou 12 semaines, avec le total et le meilleur jour. */
export function SignupsCard({ stats }: { stats: AdminStats }) {
  const { t, locale } = useI18n()
  const [period, setPeriod] = useState<Period>('days')

  const bars: Bar[] = []
  if (period === 'days') {
    for (const day of stats.signupsPerDay) {
      bars.push({ date: day.date, count: day.count })
    }
  } else {
    for (const week of stats.signupsPerWeek) {
      bars.push({ date: week.week, count: week.count })
    }
  }
  const { total, best } = summarize(bars)
  const first = bars[0]
  const last = bars[bars.length - 1]

  let chart = null
  if (first && last) {
    const range = { from: shortDate(first.date, locale), to: shortDate(last.date, locale) }
    let label = t('stats.chart_days', range)
    if (period === 'weeks') {
      label = t('stats.chart_weeks', range)
    }
    chart = (
      <div className="flex flex-col gap-1">
        <BarChart bars={bars} label={label} />
        <div className="flex justify-between text-xs text-muted" aria-hidden="true">
          <span>{range.from}</span>
          <span>{range.to}</span>
        </div>
      </div>
    )
  }

  let summary = <p className="text-muted">{t('stats.no_signups')}</p>
  if (best) {
    let bestText = t('stats.best_day', { date: shortDate(best.date, locale), count: best.count })
    if (period === 'weeks') {
      bestText = t('stats.best_week', { date: shortDate(best.date, locale), count: best.count })
    }
    summary = (
      <p className="flex flex-col text-sm">
        <span className="font-bold">{t('stats.total', { count: total })}</span>
        <span className="text-muted">{bestText}</span>
      </p>
    )
  }

  return (
    <StatsCard id="stats-signups" title={t('stats.signups')}>
      <Choices
        label={t('stats.period')}
        options={[
          { value: 'days', key: 'stats.days' },
          { value: 'weeks', key: 'stats.weeks' },
        ]}
        value={period}
        onChange={setPeriod}
      />
      {chart}
      {summary}
    </StatsCard>
  )
}
