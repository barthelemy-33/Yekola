import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { ApiError } from '../lib/api.ts'
import { enroll } from '../lib/courses.ts'
import { coursePath } from '../lib/redirects.ts'
import type { CourseCategory, CourseSummary } from '../lib/types.ts'
import { Alert } from './alert.tsx'
import { Button, buttonClass } from './button.tsx'
import { CourseBadge } from './course_badge.tsx'
import { ProgressBar } from './path/progress_card.tsx'
import { EmptyArt } from './art/state_art.tsx'

/** Cours rangés par catégorie, dans l'ordre du catalogue. */
export function groupByCategory(courses: CourseSummary[]) {
  const groups: { category: CourseCategory; courses: CourseSummary[] }[] = []
  for (const course of courses) {
    let group = groups.find((item) => item.category === course.category)
    if (!group) {
      group = { category: course.category, courses: [] }
      groups.push(group)
    }
    group.courses.push(course)
  }
  return groups
}

/**
 * Bouton d'un cours :
 * - suivi : « Continuer » vers son chemin ;
 * - élève connecté, pas inscrit : « Commencer » l'inscrit puis ouvre le chemin ;
 * - visiteur : « Commencer » ouvre l'aperçu du chemin.
 */
function CourseAction({ course }: { course: CourseSummary }) {
  const { t } = useI18n()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [enrolling, setEnrolling] = useState(false)
  const [error, setError] = useState('')

  if (course.enrolled) {
    return (
      <Link
        to={coursePath(course.slug)}
        aria-label={t('catalogue.continue_named', { title: course.title })}
        className={buttonClass('primary')}
      >
        {t('catalogue.continue')}
      </Link>
    )
  }
  if (!user) {
    return (
      <Link
        to={coursePath(course.slug)}
        aria-label={t('catalogue.start_named', { title: course.title })}
        className={buttonClass('primary')}
      >
        {t('catalogue.start')}
      </Link>
    )
  }

  async function handleStart() {
    setEnrolling(true)
    setError('')
    try {
      await enroll(course.slug)
      navigate(coursePath(course.slug))
    } catch (caught) {
      let message = t('offline.text')
      if (caught instanceof ApiError && !caught.isNetwork) {
        message = caught.message
      }
      setError(message)
      setEnrolling(false)
    }
  }

  return (
    <>
      <Alert>{error}</Alert>
      <Button
        onClick={handleStart}
        loading={enrolling}
        aria-label={t('catalogue.start_named', { title: course.title })}
      >
        {t('catalogue.start')}
      </Button>
    </>
  )
}

function CourseCard({ course }: { course: CourseSummary }) {
  const { t } = useI18n()
  let progress = null
  if (course.enrolled && course.percent !== null) {
    progress = (
      <div className="flex flex-col gap-1">
        <ProgressBar percent={course.percent} label={course.title} />
        <p className="text-sm text-muted">{t('catalogue.percent', { percent: course.percent })}</p>
      </div>
    )
  }
  return (
    <li className="flex flex-col gap-4 rounded-2xl border-2 border-border bg-surface p-5">
      <div className="flex items-start gap-4">
        <CourseBadge icon={course.icon} />
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="text-xl font-bold">{course.title}</h3>
          <p className="text-sm text-muted">
            {t('catalogue.lessons', { count: course.lessonsCount })}
          </p>
        </div>
      </div>
      <p>{course.description}</p>
      {progress}
      <CourseAction course={course} />
    </li>
  )
}

export function CourseList({ courses }: { courses: CourseSummary[] }) {
  const { t } = useI18n()
  if (courses.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl bg-surface p-5 text-center">
        <EmptyArt className="w-full max-w-40" />
        <p className="text-muted">{t('catalogue.empty')}</p>
      </div>
    )
  }
  const sections = []
  for (const group of groupByCategory(courses)) {
    const cards = []
    for (const course of group.courses) {
      cards.push(<CourseCard key={course.slug} course={course} />)
    }
    sections.push(
      <section key={group.category} className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">{t(`category.${group.category}`)}</h2>
        <ul className="grid gap-4 sm:grid-cols-2">{cards}</ul>
      </section>
    )
  }
  return <div className="flex flex-col gap-6">{sections}</div>
}

/** Catalogue en cours de chargement. */
export function CourseListSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-busy="true" className="grid gap-4 sm:grid-cols-2">
      <span className="sr-only">{label}</span>
      <div className="skeleton h-56 rounded-2xl" aria-hidden="true" />
      <div className="skeleton h-56 rounded-2xl" aria-hidden="true" />
    </div>
  )
}
