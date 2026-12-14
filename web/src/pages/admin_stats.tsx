import { useI18n } from '../lib/i18n_context.tsx'
import { useLoad } from '../lib/use_load.ts'
import { fetchAdminStats } from '../lib/admin_stats.ts'
import { Button } from '../components/button.tsx'
import { NoConnection } from '../components/no_connection.tsx'
import { SkeletonCard } from '../components/skeleton.tsx'
import { SignupsCard } from '../components/admin/signups_chart.tsx'
import {
  CoursesCard,
  DropOffsCard,
  FailedQuizzesCard,
  GuestsCard,
  MissedQuestionsCard,
  OnboardingCard,
  OverviewCard,
} from '../components/admin/stats_sections.tsx'
import { NotFound } from './not_found.tsx'

/**
 * Stats admin (GET /api/admin/stats) : une colonne de cartes sur téléphone,
 * deux sur grand écran. Uniquement des chiffres agrégés.
 */
export default function AdminStats() {
  const { t } = useI18n()
  const stats = useLoad(fetchAdminStats)

  let body
  if (stats.loading) {
    body = (
      <div className="flex flex-col gap-5">
        <SkeletonCard label={t('stats.loading')} lines={4} />
        <SkeletonCard label={t('stats.loading')} lines={4} />
      </div>
    )
  } else if (stats.error?.status === 401 || stats.error?.status === 403) {
    // Plus admin (rôle retiré en base) : comme une page qui n'existe pas
    return <NotFound />
  } else if (stats.error || !stats.data) {
    body = <NoConnection onRetry={stats.reload} />
  } else {
    const data = stats.data
    body = (
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-5">
          <OverviewCard stats={data} />
          <SignupsCard stats={data} />
          <GuestsCard stats={data} />
          <CoursesCard stats={data} />
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <DropOffsCard stats={data} />
          <FailedQuizzesCard stats={data} />
          <MissedQuestionsCard stats={data} />
          <OnboardingCard stats={data} />
        </div>
      </div>
    )
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 pt-4 pb-10 xl:max-w-5xl xl:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{t('stats.title')}</h1>
        <Button variant="secondary" onClick={stats.reload} loading={stats.loading}>
          {t('stats.refresh')}
        </Button>
      </div>
      {body}
    </main>
  )
}
