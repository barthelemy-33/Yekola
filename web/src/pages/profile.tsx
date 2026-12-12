import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../lib/auth_context.tsx'
import type { User } from '../lib/types.ts'
import { useI18n } from '../lib/i18n_context.tsx'
import { fetchCourses } from '../lib/courses.ts'
import { coursePath, PATHS } from '../lib/redirects.ts'
import { useLoad } from '../lib/use_load.ts'
import { Alert } from '../components/alert.tsx'
import { Button } from '../components/button.tsx'
import { CourseBadge } from '../components/course_badge.tsx'
import { LanguageSwitch } from '../components/language_switch.tsx'
import { NoConnection } from '../components/no_connection.tsx'
import { ProgressBar } from '../components/path/progress_card.tsx'
import { AccountCards, MobileAccountCards, PageWithPanel } from '../components/side_panel.tsx'
import { SkeletonCard } from '../components/skeleton.tsx'
import { ThemeSwitch } from '../components/theme_switch.tsx'
import { MotionSettings } from '../components/effects_switch.tsx'
import { StreakSettings } from '../components/streak_settings.tsx'

/** Cours suivis, avec leur progression. */
function MyCourses({ user }: { user: User }) {
  const { t, locale } = useI18n()
  const load = useCallback(() => fetchCourses(user, locale), [user, locale])
  const courses = useLoad(load)

  if (courses.loading) {
    return <SkeletonCard label={t('catalogue.loading')} lines={2} />
  }
  if (!courses.data) {
    return <NoConnection onRetry={courses.reload} />
  }
  const items = []
  for (const course of courses.data) {
    if (!course.enrolled) {
      continue
    }
    items.push(
      <li key={course.slug}>
        <Link
          to={coursePath(course.slug)}
          className="flex items-center gap-3 rounded-2xl border-2 border-border bg-surface p-4"
        >
          <CourseBadge icon={course.icon} className="size-10" />
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="font-bold">{course.title}</span>
            <ProgressBar percent={course.percent ?? 0} label={course.title} />
          </span>
          <span className="text-sm font-bold text-muted">{course.percent ?? 0} %</span>
        </Link>
      </li>
    )
  }
  if (items.length === 0) {
    return (
      <p className="text-muted">
        {t('profile.no_courses')}{' '}
        <Link to={PATHS.catalogue} className="font-bold text-link underline">
          {t('path.see_catalogue')}
        </Link>
      </p>
    )
  }
  return <ul className="flex flex-col gap-3">{items}</ul>
}

/** Profil simple : compte, série et XP, cours suivis, thème, langue, effets, vibrations, déconnexion. Le reste en F6. */
export default function Profile() {
  const { t } = useI18n()
  const { user, logout } = useAuth()
  const [leaving, setLeaving] = useState(false)
  const [error, setError] = useState('')

  async function handleLogout() {
    setLeaving(true)
    setError('')
    try {
      await logout()
    } catch {
      setError(t('offline.text'))
      setLeaving(false)
    }
  }

  let account = <MobileAccountCards />
  let streak = null
  let courses = null
  let logoutButton = null
  if (user && user.isGuest) {
    // Invité : sa carte (Créer un profil / Se connecter) en haut ; pas de
    // déconnexion, qui lui ferait perdre sa progression.
    courses = (
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">{t('profile.my_courses')}</h2>
        <MyCourses user={user} />
      </section>
    )
  } else if (user) {
    account = (
      <>
        {/* La série est détaillée ici : pas de ligne « série » en plus */}
        <MobileAccountCards streak={false} />
        <div>
          <p className="text-xl font-bold">{user.fullName}</p>
          <p className="text-muted">{user.email}</p>
        </div>
      </>
    )
    streak = <StreakSettings user={user} />
    courses = (
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">{t('profile.my_courses')}</h2>
        <MyCourses user={user} />
      </section>
    )
    logoutButton = (
      <div className="flex flex-col gap-2">
        <Alert>{error}</Alert>
        <Button variant="secondary" onClick={handleLogout} loading={leaving}>
          {t('common.logout')}
        </Button>
      </div>
    )
  }

  return (
    <PageWithPanel wide panel={<AccountCards streak={false} />}>
      <h1 className="text-3xl font-bold">{t('profile.title')}</h1>
      {account}
      {streak}
      {courses}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">{t('profile.settings')}</h2>
        <div className="flex flex-col gap-2">
          <h3 className="font-bold">{t('settings.theme')}</h3>
          <ThemeSwitch />
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-bold">{t('settings.language')}</h3>
          <LanguageSwitch />
        </div>
        <MotionSettings />
      </section>
      {logoutButton}
    </PageWithPanel>
  )
}
