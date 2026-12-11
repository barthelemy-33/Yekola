import { useCallback } from 'react'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { fetchCourses } from '../lib/courses.ts'
import { useLoad } from '../lib/use_load.ts'
import { CourseList, CourseListSkeleton } from '../components/course_list.tsx'
import { NoConnection } from '../components/no_connection.tsx'
import { AccountCards, MobileAccountCards, PageWithPanel } from '../components/side_panel.tsx'

/** Catalogue : ouvert aux visiteurs (cours de leur langue). */
export default function Catalogue() {
  const { t, locale } = useI18n()
  const { user } = useAuth()
  const load = useCallback(() => fetchCourses(user, locale), [user, locale])
  const courses = useLoad(load)

  let body = <CourseListSkeleton label={t('catalogue.loading')} />
  if (!courses.loading) {
    if (courses.data) {
      body = <CourseList courses={courses.data} />
    } else {
      body = <NoConnection onRetry={courses.reload} />
    }
  }

  return (
    <PageWithPanel wide panel={<AccountCards />}>
      <MobileAccountCards visitor={false} />
      <h1 className="text-3xl font-bold">{t('catalogue.title')}</h1>
      <p className="text-muted">{t('catalogue.intro')}</p>
      {body}
    </PageWithPanel>
  )
}
