import { useCallback, useEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import { prefetchNextLesson } from '../../lib/prefetch.ts'
import { Link } from 'react-router'
import { useAuth } from '../../lib/auth_context.tsx'
import { useI18n } from '../../lib/i18n_context.tsx'
import { ApiError } from '../../lib/api.ts'
import { enroll, fetchPlan, storeCurrentCourse } from '../../lib/courses.ts'
import { levelNodes } from '../../lib/course_path.ts'
import { prefersReducedMotion } from '../../lib/motion.ts'
import { clearLessonDone, readLessonDone, readLessonUnlocked } from '../../lib/just_done.ts'
import { PATHS } from '../../lib/redirects.ts'
import type { CoursePlan, PlanLevel } from '../../lib/types.ts'
import { useLoad } from '../../lib/use_load.ts'
import { Alert } from '../alert.tsx'
import { Button, buttonClass } from '../button.tsx'
import { IconBack, IconBook } from '../icons.tsx'
import { NoConnection } from '../no_connection.tsx'
import { AccountCards, MobileAccountCards, PageWithPanel } from '../side_panel.tsx'
import { Skeleton } from '../skeleton.tsx'
import { GuidePanel } from './guide_panel.tsx'
import { PathNodeItem } from './path_node.tsx'
import { ProgressCard } from './progress_card.tsx'

/** Niveau où se trouve la prochaine étape (celui affiché dans la bannière au départ). */
export function levelIndexOfNext(plan: CoursePlan): number {
  const next = plan.progress.next
  if (!next) {
    return 0
  }
  for (let index = 0; index < plan.levels.length; index++) {
    const level = plan.levels[index]
    if (!level) {
      continue
    }
    if (next.type === 'exercise' && level.exercise?.id === next.id) {
      return index
    }
    for (const lesson of level.lessons) {
      if (next.type === 'lesson' && lesson.id === next.id) {
        return index
      }
    }
  }
  return 0
}

/** Bannière du niveau visible, collée en haut pendant le défilement. */
function LevelBanner({
  plan,
  level,
  onGuide,
  guideRef,
}: {
  plan: CoursePlan
  level: PlanLevel
  onGuide: () => void
  guideRef: Ref<HTMLButtonElement>
}) {
  const { t } = useI18n()
  return (
    <div className="sticky top-2 z-30 flex items-center gap-3 rounded-2xl bg-primary px-3 py-3 text-on-primary shadow-[0_4px_0_#0f5fae]">
      <Link
        to={PATHS.catalogue}
        aria-label={t('path.back')}
        className="grid size-11 shrink-0 place-items-center rounded-xl"
      >
        <IconBack />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold tracking-wide uppercase opacity-90">
          {t('path.course_level', {
            course: plan.title,
            level: t(`difficulty.${level.difficulty}`),
          })}
        </p>
        <p className="text-xl leading-tight font-bold">{level.title}</p>
      </div>
      <button
        ref={guideRef}
        type="button"
        onClick={onGuide}
        aria-label={t('path.guide')}
        className="flex min-h-11 shrink-0 items-center gap-2 rounded-xl border-2 border-white/40 px-3 font-bold"
      >
        <IconBook />
        <span className="hidden sm:inline" aria-hidden="true">
          {t('path.guide')}
        </span>
      </button>
    </div>
  )
}

/** Séparateur de niveau (titre pour les lecteurs d'écran, badge « Validé par test »). */
function LevelSeparator({ level, first, id }: { level: PlanLevel; first: boolean; id: string }) {
  const { t } = useI18n()
  const skipped = level.validationMethod === 'saute_par_test'
  let badge = null
  if (skipped) {
    badge = (
      <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-on-accent">
        {t('path.validated_by_test')}
      </span>
    )
  }
  // Le premier niveau est déjà dans la bannière : son titre n'est visible que s'il a un badge.
  let style = 'flex items-center gap-3 text-sm font-bold text-muted'
  if (first && !skipped) {
    style = 'sr-only'
  }
  return (
    <h2 id={id} className={style}>
      <span className="h-0.5 flex-1 bg-border" aria-hidden="true" />
      <span>{t(`difficulty.${level.difficulty}`)}</span>
      {badge}
      <span className="h-0.5 flex-1 bg-border" aria-hidden="true" />
    </h2>
  )
}

/** Élève connecté qui ne suit pas encore ce cours (aperçu). */
function PreviewCard({
  enrolling,
  error,
  onEnroll,
}: {
  enrolling: boolean
  error: string
  onEnroll: () => void
}) {
  const { t } = useI18n()
  return (
    <section className="flex flex-col gap-3 rounded-2xl border-2 border-accent bg-surface p-5">
      <h2 className="text-lg font-bold">{t('path.preview_title')}</h2>
      <p className="text-muted">{t('path.preview_text')}</p>
      <Alert>{error}</Alert>
      <Button onClick={onEnroll} loading={enrolling}>
        {t('path.enroll')}
      </Button>
    </section>
  )
}

/** Suit le niveau visible : celui qui passe sous la bannière. */
function useVisibleLevel(initial: number) {
  const [visible, setVisible] = useState(initial)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container || typeof IntersectionObserver === 'undefined') {
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(Number((entry.target as HTMLElement).dataset.levelIndex))
          }
        }
      },
      // Bande fine sous la bannière : le niveau qui la traverse est le niveau visible.
      { rootMargin: '-120px 0px -70% 0px' }
    )
    for (const section of container.querySelectorAll('[data-level-index]')) {
      observer.observe(section)
    }
    return () => observer.disconnect()
  }, [])

  return { visible, containerRef }
}

function PathContent({
  plan,
  enrolling,
  enrollError,
  onEnroll,
}: {
  plan: CoursePlan
  enrolling: boolean
  enrollError: string
  onEnroll: () => void
}) {
  const { t } = useI18n()
  const { user } = useAuth()
  const [openKey, setOpenKey] = useState<string | null>(null)
  const [guideOpen, setGuideOpen] = useState(false)
  const { visible, containerRef } = useVisibleLevel(levelIndexOfNext(plan))
  const nextRef = useRef<HTMLButtonElement>(null)
  const guideRef = useRef<HTMLButtonElement>(null)
  // Leçon tout juste réussie : son nœud fait un éclat de lumière, une seule fois.
  const [justDone] = useState(readLessonDone)
  // Leçon tout juste débloquée : son cadenas s'ouvre, une fois.
  const [justUnlocked] = useState(readLessonUnlocked)
  useEffect(() => {
    clearLessonDone()
  }, [])

  // « Mon cours » rouvrira ce cours.
  useEffect(() => {
    storeCurrentCourse(plan.slug)
  }, [plan.slug])

  // Prochaine leçon gardée pour le hors ligne (élève inscrit seulement)
  const nextStep = plan.progress.next
  const enrolled = plan.enrolled
  useEffect(() => {
    if (enrolled) {
      prefetchNextLesson(user, nextStep)
    }
  }, [user, enrolled, nextStep])

  // À l'ouverture : défile jusqu'à la prochaine leçon (instantané si moins de mouvement).
  useEffect(() => {
    let behavior: ScrollBehavior = 'smooth'
    if (prefersReducedMotion()) {
      behavior = 'instant'
    }
    nextRef.current?.scrollIntoView({ block: 'center', behavior })
  }, [plan])

  const level = plan.levels[visible] ?? plan.levels[0]

  function closeGuide() {
    setGuideOpen(false)
    guideRef.current?.focus()
  }

  const sections: ReactNode[] = []
  for (let index = 0; index < plan.levels.length; index++) {
    const current = plan.levels[index]
    if (!current) {
      continue
    }
    const items = []
    for (const node of levelNodes(current, plan.progress.next)) {
      let nodeRef = undefined
      if (node.state === 'next') {
        nodeRef = nextRef
      }
      items.push(
        <PathNodeItem
          key={node.key}
          node={node}
          expanded={openKey === node.key}
          onToggle={() => {
            if (openKey === node.key) {
              setOpenKey(null)
            } else {
              setOpenKey(node.key)
            }
          }}
          nodeRef={nodeRef}
          celebrate={node.type === 'lesson' && node.state === 'completed' && node.id === justDone}
          unlocking={node.type === 'lesson' && node.state !== 'locked' && node.id === justUnlocked}
          preview={plan.preview}
          enrolling={enrolling}
          onEnroll={onEnroll}
        />
      )
    }
    const titleId = `level-${current.position}`
    sections.push(
      <section
        key={current.position}
        data-level-index={index}
        aria-labelledby={titleId}
        className="flex flex-col gap-6 pt-6"
      >
        <LevelSeparator level={current} first={index === 0} id={titleId} />
        <ol className="flex flex-col items-center gap-6">{items}</ol>
      </section>
    )
  }

  let preview = null
  if (user && plan.preview) {
    preview = <PreviewCard enrolling={enrolling} error={enrollError} onEnroll={onEnroll} />
  }
  let completed = null
  if (plan.progress.courseCompleted) {
    completed = (
      <p className="rounded-2xl bg-surface p-5 text-center text-lg font-bold" role="status">
        {t('path.completed')}
      </p>
    )
  }
  let guide = null
  if (guideOpen && level) {
    guide = (
      <GuidePanel
        level={level}
        canOpenLessons={user !== null && !plan.preview}
        onClose={closeGuide}
      />
    )
  }
  let progress = null
  if (user && plan.enrolled) {
    progress = <ProgressCard plan={plan} />
  }

  let banner = null
  if (level) {
    banner = (
      <LevelBanner
        plan={plan}
        level={level}
        onGuide={() => setGuideOpen(true)}
        guideRef={guideRef}
      />
    )
  }

  return (
    <PageWithPanel
      panel={
        <>
          {progress}
          <AccountCards />
        </>
      }
    >
      <h1 className="sr-only">{plan.title}</h1>
      <MobileAccountCards />
      {preview}
      {banner}
      <div ref={containerRef} className="pb-10">
        {sections}
      </div>
      {completed}
      {guide}
    </PageWithPanel>
  )
}

/** Chemin en cours de chargement : bannière et quelques nœuds gris. */
function PathSkeleton() {
  const { t } = useI18n()
  const nodes = []
  const offsets = [0, 40, 64, 40, 0]
  for (const offset of offsets) {
    nodes.push(
      <span key={offset + nodes.length * 100} style={{ transform: `translateX(${offset}px)` }}>
        <Skeleton className="size-16 rounded-full" />
      </span>
    )
  }
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-6">
      <span className="sr-only">{t('path.loading')}</span>
      <Skeleton className="h-20 w-full rounded-2xl" />
      <div className="flex flex-col items-center gap-6">{nodes}</div>
    </div>
  )
}

/** Cours introuvable (ou dans l'autre langue). */
function CourseNotFound() {
  const { t } = useI18n()
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl bg-surface p-6 text-center">
      <h1 className="text-2xl font-bold">{t('path.not_found')}</h1>
      <p className="text-muted">{t('path.not_found_text')}</p>
      <Link to={PATHS.catalogue} className={buttonClass('primary')}>
        {t('path.see_catalogue')}
      </Link>
    </div>
  )
}

/**
 * Chemin d'un cours, ouvert aux visiteurs (aperçu). Un élève connecté qui
 * ne suit pas le cours voit aussi l'aperçu, avec « Commencer ce cours ».
 */
export function CoursePath({ slug }: { slug: string }) {
  const { user } = useAuth()
  const { locale, t } = useI18n()
  const load = useCallback(() => fetchPlan(slug, user, locale), [slug, user, locale])
  const plan = useLoad(load)
  const [enrolling, setEnrolling] = useState(false)
  const [enrollError, setEnrollError] = useState('')

  async function handleEnroll() {
    setEnrolling(true)
    setEnrollError('')
    try {
      await enroll(slug)
      plan.reload()
    } catch (error) {
      let message = t('offline.text')
      if (error instanceof ApiError && !error.isNetwork) {
        message = error.message
      }
      setEnrollError(message)
    } finally {
      setEnrolling(false)
    }
  }

  if (plan.loading) {
    return (
      <PageWithPanel panel={<AccountCards />}>
        <PathSkeleton />
      </PageWithPanel>
    )
  }
  if (plan.error || !plan.data) {
    let body = <NoConnection onRetry={plan.reload} />
    if (plan.error && plan.error.status === 404) {
      body = <CourseNotFound />
    }
    return <PageWithPanel panel={<AccountCards />}>{body}</PageWithPanel>
  }
  return (
    <PathContent
      plan={plan.data}
      enrolling={enrolling}
      enrollError={enrollError}
      onEnroll={handleEnroll}
    />
  )
}
