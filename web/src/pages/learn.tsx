import { useCallback } from 'react'
import { useUser } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { fetchCourses, pickCurrentCourse, readCurrentCourse } from '../lib/courses.ts'
import { useLoad } from '../lib/use_load.ts'
import { CourseList, CourseListSkeleton } from '../components/course_list.tsx'
import { CoursePath } from '../components/path/course_path.tsx'
import { NoConnection } from '../components/no_connection.tsx'
import { AccountCards, MobileAccountCards, PageWithPanel } from '../components/side_panel.tsx'

/**
 * « Mon cours » : le chemin du dernier cours ouvert sur l'appareil, sinon du
 * premier cours suivi. Sans cours suivi : bonjour et le catalogue.
 */
export default function Learn() {
  const { t, locale } = useI18n()
  const user = useUser()
  const load = useCallback(() => fetchCourses(user, locale), [user, locale])
  const courses = useLoad(load)

  if (!courses.loading && courses.data) {
    const slug = pickCurrentCourse(readCurrentCourse(), courses.data)
    if (slug) {
      return <CoursePath key={slug} slug={slug} />
    }
  }

  let body = <CourseListSkeleton label={t('catalogue.loading')} />
  if (!courses.loading) {
    if (courses.data) {
      body = <CourseList courses={courses.data} />
    } else {
      body = <NoConnection onRetry={courses.reload} />
    }
  }

  // Invité : pas encore de nom
  let hello = t('learn.hello_guest')
  if (user.fullName) {
    hello = t('learn.hello', { name: user.fullName })
  }

  return (
    <PageWithPanel wide panel={<AccountCards />}>
      <MobileAccountCards />
      <h1 className="text-3xl font-bold">{hello}</h1>
      <p className="text-muted">{t('learn.choose')}</p>
      {body}
    </PageWithPanel>
  )
}
