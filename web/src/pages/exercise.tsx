import { Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { ApiError } from '../lib/api.ts'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { Markdown } from '../lib/markdown.tsx'
import { myCourseHref } from '../lib/my_course.ts'
import { coursePath, exercisePath, PATHS } from '../lib/redirects.ts'
import { playSound } from '../lib/sounds.ts'
import { vibrate } from '../lib/vibration.ts'
import { withRewards } from '../lib/rewards.ts'
import { useLoad } from '../lib/use_load.ts'
import { useMediaQuery } from '../lib/use_media.ts'
import {
  fetchExercise,
  initialCode,
  saveDraft,
  submitExercise,
  type Exercise,
  type ExerciseResult,
} from '../lib/exercises.ts'
import type { User } from '../lib/types.ts'
import { Alert } from '../components/alert.tsx'
import { Button, buttonClass } from '../components/button.tsx'
import { IconClose } from '../components/icons.tsx'
import { NoConnection } from '../components/no_connection.tsx'
import { SkeletonCard } from '../components/skeleton.tsx'
import { VisitorCard } from '../components/side_panel.tsx'
import { VerifyEmailForm } from '../components/verify_email_form.tsx'
import type { EditorHandle } from '../components/exercise/code_editor.tsx'
import { PreviewPanel } from '../components/exercise/preview_panel.tsx'
import { ResultPanel } from '../components/exercise/result_panel.tsx'

/*
 * Exercice de fin de niveau (F5), en plein écran : consigne, éditeur,
 * aperçu, puis la correction du serveur (seul arbitre).
 * Téléphone : consigne repliable, éditeur, « Aperçu » et « Vérifier ».
 * Grand écran : deux colonnes (consigne et éditeur | aperçu et résultat).
 */

// L'éditeur (CodeMirror) n'est chargé que sur cette page
const CodeEditor = lazy(() => import('../components/exercise/code_editor.tsx'))

/** Deux colonnes à partir de cette largeur. */
const TWO_COLUMNS = '(min-width: 1024px)'

function ExerciseFrame({
  closeTo,
  title,
  children,
}: {
  closeTo: string
  title?: string
  children: ReactNode
}) {
  const { t } = useI18n()
  let heading = null
  if (title) {
    heading = <p className="truncate font-bold">{title}</p>
  }
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 bg-bg">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-3 py-2">
          <Link
            to={closeTo}
            aria-label={t('exercise.close')}
            className="grid size-11 shrink-0 place-items-center rounded-xl text-muted"
          >
            <IconClose />
          </Link>
          {heading}
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 pt-2 pb-24">
        {children}
      </main>
    </div>
  )
}

function ExerciseMessage({
  closeTo,
  title,
  text,
  action,
}: {
  closeTo: string
  title: string
  text: string
  action: ReactNode
}) {
  return (
    <ExerciseFrame closeTo={closeTo}>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-muted">{text}</p>
        {action}
      </div>
    </ExerciseFrame>
  )
}

/** « Vérifie ton email », dans l'exercice (email vérifié obligatoire). */
function VerifyCard({
  title,
  intro,
  children,
}: {
  title: string
  intro: string | undefined
  children: ReactNode
}) {
  const { t } = useI18n()
  let introText = null
  if (intro) {
    introText = <p>{intro}</p>
  }
  return (
    <section
      aria-labelledby="verify-title"
      className="mx-auto flex w-full max-w-md flex-col gap-4 rounded-2xl border-2 border-accent bg-surface p-5"
      data-testid="verify-card"
    >
      <h1 id="verify-title" className="text-2xl font-bold">
        {title}
      </h1>
      <p className="text-muted">{t('exercise.verify_needed')}</p>
      {introText}
      {children}
    </section>
  )
}

function sendError(error: unknown, fallback: string): string {
  if (error instanceof ApiError && !error.isNetwork && error.status !== 0) {
    return error.message
  }
  return fallback
}

function Workspace({ exercise, user }: { exercise: Exercise; user: User }) {
  const { t } = useI18n()
  const { updateUser } = useAuth()
  const twoColumns = useMediaQuery(TWO_COLUMNS)
  const [code, setCode] = useState(() => initialCode(user.id, exercise))
  const [result, setResult] = useState<ExerciseResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [previewOpen, setPreviewOpen] = useState(false)
  const [runSignal, setRunSignal] = useState(0)
  const editor = useRef<EditorHandle>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  // Code à l'ouverture : l'éditeur le prend une fois, puis il est la source
  const [startCode] = useState(code)

  // Brouillon gardé dans le navigateur (perdu ni par un rechargement, ni hors ligne)
  useEffect(() => {
    const timer = window.setTimeout(() => saveDraft(user.id, exercise.id, code), 400)
    return () => window.clearTimeout(timer)
  }, [code, user.id, exercise.id])

  const onChange = useCallback((value: string) => setCode(value), [])

  async function check() {
    setBusy(true)
    setError('')
    try {
      const graded = await submitExercise(exercise.id, code)
      setResult(graded)
      if (graded.passed) {
        playSound('done')
        vibrate('done')
      } else {
        playSound('wrong')
      }
      if (graded.rewards) {
        updateUser(withRewards(user, graded.rewards))
      }
      window.requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView?.({ block: 'start' })
      })
    } catch (caught) {
      // Le code reste là : on peut renvoyer
      setError(sendError(caught, t('exercise.verify_offline')))
    } finally {
      setBusy(false)
    }
  }

  function retry() {
    setResult(null)
    window.scrollTo({ top: 0 })
    editor.current?.focus()
  }

  function restart() {
    editor.current?.setCode(exercise.starterCode)
    setCode(exercise.starterCode)
    setResult(null)
  }

  function openPreview() {
    setPreviewOpen(!previewOpen)
    if (!previewOpen && exercise.language === 'js') {
      setRunSignal(runSignal + 1)
    }
  }

  const checklist = []
  let index = 0
  for (const check of exercise.checklist) {
    checklist.push(
      <li key={index}>
        <Markdown text={check.label} />
      </li>
    )
    index++
  }

  let status = null
  if (exercise.level.validated) {
    status = <p className="text-sm font-bold text-success">{t('exercise.already_passed')}</p>
  }

  // Consigne : ouverte au départ, repliable (téléphone)
  const instructions = (
    <details
      open
      className="rounded-xl border-2 border-border bg-surface p-4"
      data-testid="instructions"
    >
      <summary className="cursor-pointer text-lg font-bold">{t('exercise.instructions')}</summary>
      <div className="mt-3 flex flex-col gap-3">
        <Markdown text={exercise.instructions} />
        <h2 className="font-bold">{t('exercise.checklist', { passScore: exercise.passScore })}</h2>
        <ul className="list-disc pl-5">{checklist}</ul>
      </div>
    </details>
  )

  const editorView = (
    <Suspense fallback={<SkeletonCard label={t('exercise.editor_loading')} lines={6} />}>
      <CodeEditor
        initialCode={startCode}
        language={exercise.language}
        label={t('exercise.editor_label', { language: exercise.language.toUpperCase() })}
        onChange={onChange}
        handle={editor}
      />
    </Suspense>
  )

  let previewToggle = null
  if (!twoColumns) {
    let label = t('exercise.show_preview')
    if (previewOpen) {
      label = t('exercise.hide_preview')
    }
    previewToggle = (
      <Button
        variant="secondary"
        onClick={openPreview}
        aria-expanded={previewOpen}
        className="flex-1"
      >
        {label}
      </Button>
    )
  }

  const actions = (
    <div className="flex flex-col gap-3">
      <Alert>{error}</Alert>
      <div className="flex gap-3">
        {previewToggle}
        <Button onClick={() => void check()} loading={busy} className="flex-1">
          {t('exercise.check')}
        </Button>
      </div>
      <button
        type="button"
        onClick={restart}
        className="self-center font-semibold text-link underline"
      >
        {t('exercise.restart')}
      </button>
    </div>
  )

  let preview = null
  if (twoColumns || previewOpen) {
    preview = (
      <PreviewPanel
        language={exercise.language}
        code={code}
        previewHtml={exercise.previewHtml}
        runSignal={runSignal}
      />
    )
  }

  let resultView = null
  if (result) {
    resultView = (
      <div ref={resultRef} className="scroll-mt-16">
        <ResultPanel exercise={exercise} result={result} onRetry={retry} />
      </div>
    )
  }

  return (
    <ExerciseFrame closeTo={coursePath(exercise.course.slug)} title={exercise.course.title}>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-bold text-muted uppercase">
          {t('exercise.kicker', { level: exercise.level.title })}
        </p>
        <h1 className="text-2xl font-bold">{exercise.title}</h1>
        {status}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          {instructions}
          {editorView}
          {actions}
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          {preview}
          {resultView}
        </div>
      </div>
    </ExerciseFrame>
  )
}

function ExerciseLoader({ exerciseId, user }: { exerciseId: number; user: User }) {
  const { t } = useI18n()
  const load = useCallback(() => fetchExercise(exerciseId), [exerciseId])
  const exercise = useLoad(load)
  const back = myCourseHref(user)

  if (exercise.loading) {
    return (
      <ExerciseFrame closeTo={back}>
        <SkeletonCard label={t('exercise.loading')} lines={5} />
      </ExerciseFrame>
    )
  }
  if (exercise.data) {
    return <Workspace exercise={exercise.data} user={user} />
  }
  const error = exercise.error
  const backLink = (
    <Link to={back} className={buttonClass('primary')}>
      {t('lesson.back')}
    </Link>
  )
  if (error && error.code === 'E_ACCOUNT_REQUIRED') {
    const suite = encodeURIComponent(exercisePath(exerciseId))
    return (
      <ExerciseMessage
        closeTo={back}
        title={t('end.guest.required_title')}
        text={t('exercise.account_required')}
        action={
          <div className="flex w-full max-w-sm flex-col gap-3">
            <Link to={`${PATHS.signup}?suite=${suite}`} className={buttonClass('primary')}>
              {t('guest.signup')}
            </Link>
            <Link to={`${PATHS.login}?suite=${suite}`} className={buttonClass('secondary')}>
              {t('home.login')}
            </Link>
          </div>
        }
      />
    )
  }
  if (error && error.code === 'E_EMAIL_NOT_VERIFIED' && user.email !== null) {
    return (
      <ExerciseFrame closeTo={back}>
        <VerifyEmailForm
          user={{ ...user, email: user.email }}
          onVerified={exercise.reload}
          frame={(title, intro, body) => (
            <VerifyCard title={title} intro={intro}>
              {body}
            </VerifyCard>
          )}
          footer={
            <Link to={back} className="text-center font-semibold text-link underline">
              {t('verify.later')}
            </Link>
          }
        />
      </ExerciseFrame>
    )
  }
  if (error && error.code === 'E_LOCKED') {
    return (
      <ExerciseMessage
        closeTo={back}
        title={t('exercise.locked_title')}
        text={error.message}
        action={backLink}
      />
    )
  }
  if (error && error.code === 'E_NOT_ENROLLED') {
    return (
      <ExerciseMessage
        closeTo={back}
        title={t('lesson.not_enrolled_title')}
        text={t('lesson.not_enrolled_text')}
        action={
          <Link to={PATHS.catalogue} className={buttonClass('primary')}>
            {t('path.see_catalogue')}
          </Link>
        }
      />
    )
  }
  if (error && error.status === 404) {
    return (
      <ExerciseMessage
        closeTo={back}
        title={t('exercise.not_found')}
        text={t('exercise.not_found_text')}
        action={backLink}
      />
    )
  }
  return (
    <ExerciseFrame closeTo={back}>
      <NoConnection onRetry={exercise.reload} />
    </ExerciseFrame>
  )
}

/** Exercice : /exercices/:id. Un visiteur voit l'invitation à créer son profil. */
export default function ExercisePage() {
  const { t } = useI18n()
  const { user } = useAuth()
  const { id = '' } = useParams()
  const exerciseId = Number(id)

  if (!user) {
    return (
      <ExerciseFrame closeTo={myCourseHref(null)}>
        <p className="text-muted">{t('exercise.visitor_text')}</p>
        <VisitorCard />
      </ExerciseFrame>
    )
  }
  return <ExerciseLoader key={exerciseId} exerciseId={exerciseId} user={user} />
}
