import { useCallback } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../lib/auth_context.tsx'
import type { User } from '../lib/types.ts'
import { useI18n } from '../lib/i18n_context.tsx'
import { fetchCourses } from '../lib/courses.ts'
import { coursePath, PATHS } from '../lib/redirects.ts'
import { useLoad } from '../lib/use_load.ts'
import { buttonClass } from '../components/button.tsx'
import { CourseBadge } from '../components/course_badge.tsx'
import { NoConnection } from '../components/no_connection.tsx'
import { ProgressBar } from '../components/path/progress_card.tsx'
import { AccountCards, MobileAccountCards, PageWithPanel } from '../components/side_panel.tsx'
import { SkeletonCard } from '../components/skeleton.tsx'
import { AppearanceSection } from '../components/settings/appearance_section.tsx'
import { StreakSettings } from '../components/streak_settings.tsx'
import { EmptyArt } from '../components/art/state_art.tsx'
import { UserAvatar } from '../components/avatar/user_avatar.tsx'
import { AvatarArt, avatarBackground } from '../components/avatar/avatar_art.tsx'
import { IconPencil } from '../components/icons.tsx'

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
      <div className="flex flex-col items-center gap-2 text-center">
        <EmptyArt className="w-full max-w-40" />
        <p className="text-muted">
          {t('profile.no_courses')}{' '}
          <Link to={PATHS.catalogue} className="font-bold text-link underline">
            {t('path.see_catalogue')}
          </Link>
        </p>
      </div>
    )
  }
  return <ul className="flex flex-col gap-3">{items}</ul>
}

/** « Depuis décembre 2026 » : mois et année de l'inscription. */
function memberSince(createdAt: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
    new Date(createdAt)
  )
}

/**
 * Haut du profil : l'avatar en grand sur son fond, avec un crayon pour le
 * modifier ; sans avatar, l'initiale et « Créer mon avatar ».
 */
function ProfileHeader({ user }: { user: User }) {
  const { t, locale } = useI18n()
  let banner = (
    <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-2 px-4 py-8">
      <UserAvatar user={user} className="size-28 text-5xl" />
      <Link to={PATHS.avatar} className={buttonClass('secondary')}>
        {t('avatar.create')}
      </Link>
    </div>
  )
  if (user.avatar) {
    banner = (
      <div
        className="relative overflow-hidden rounded-2xl"
        style={{ backgroundColor: avatarBackground(user.avatar) }}
      >
        <AvatarArt
          avatar={user.avatar}
          frame="banner"
          className="mx-auto block h-auto w-full max-w-md"
        />
        <Link
          to={PATHS.avatar}
          aria-label={t('avatar.edit')}
          title={t('avatar.edit')}
          className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-xl border-2 border-border bg-surface text-text"
        >
          <IconPencil className="size-5" />
        </Link>
      </div>
    )
  }
  return (
    <section className="flex flex-col gap-4">
      {banner}
      <div className="flex flex-col gap-1">
        <p className="text-2xl font-bold">{user.fullName}</p>
        <p className="truncate text-muted">{user.email}</p>
        <p className="text-sm">
          {t('profile.since', { date: memberSince(user.createdAt, locale) })}
        </p>
      </div>
    </section>
  )
}

/**
 * Profil : compte, série et XP, cours suivis, et le lien vers les réglages.
 * Un visiteur (sans compte) règle ici l'apparence.
 */
export default function Profile() {
  const { t } = useI18n()
  const { user } = useAuth()

  let account = <MobileAccountCards />
  let streak = null
  let courses = null
  // Visiteur : pas de page de réglages, l'apparence se règle ici
  let settings = <AppearanceSection />
  if (user) {
    settings = (
      <Link to={PATHS.settings} className={buttonClass('secondary')}>
        {t('profile.settings')}
      </Link>
    )
  }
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
        <ProfileHeader user={user} />
      </>
    )
    streak = <StreakSettings user={user} />
    courses = (
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">{t('profile.my_courses')}</h2>
        <MyCourses user={user} />
      </section>
    )
  }

  return (
    <PageWithPanel wide panel={<AccountCards streak={false} />}>
      <h1 className="text-3xl font-bold">{t('profile.title')}</h1>
      {account}
      {streak}
      {courses}
      {settings}
    </PageWithPanel>
  )
}
