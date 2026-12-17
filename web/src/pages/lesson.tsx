import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { ApiError } from '../lib/api.ts'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { fetchLesson, sendAnswer, startQuiz } from '../lib/lessons.ts'
import { myCourseHref } from '../lib/my_course.ts'
import { isRetry, nextQuestion, recordAnswer, startFlow, type QuizFlow } from '../lib/quiz_flow.ts'
import { coursePath, lessonPath, PATHS } from '../lib/redirects.ts'
import { playSound } from '../lib/sounds.ts'
import { vibrate } from '../lib/vibration.ts'
import { clearLessonDone, markLessonDone } from '../lib/just_done.ts'
import { guestPrompt } from '../lib/guest_prompt.ts'
import { withRewards } from '../lib/rewards.ts'
import { COMBO_MIN, comboTier, pitchStep, type ComboTier } from '../lib/combo.ts'
import type { AnswerResult, Lesson } from '../lib/types.ts'
import { useLoad } from '../lib/use_load.ts'
import { Alert } from '../components/alert.tsx'
import { Button, buttonClass } from '../components/button.tsx'
import { IconClose } from '../components/icons.tsx'
import { NoConnection } from '../components/no_connection.tsx'
import { LessonProgressBar } from '../components/lesson/effects.tsx'
import { VisitorCard } from '../components/side_panel.tsx'
import { SkeletonCard } from '../components/skeleton.tsx'
import { EndScreen } from '../components/lesson/end_screen.tsx'
import { FeedbackBar } from '../components/lesson/feedback_bar.tsx'
import { LessonStepView } from '../components/lesson/lesson_step.tsx'
import { QuestionView } from '../components/lesson/question_view.tsx'

/**
 * Lecteur de leçon (F4), en plein écran, sans barre de navigation :
 * étapes une par une, puis le QCM question par question (corrigé par le
 * serveur), puis l'écran de fin. Sections 7 et 10 de docs/design.md.
 */

/**
 * Avancement : `tier` (combo) change la couleur de la barre, `shine` fait
 * passer un reflet à chaque nouvelle valeur (bonne réponse).
 */
interface Progress {
  done: number
  total: number
  tier?: ComboTier
  shine?: number
  /** Bonnes réponses de suite : « 3 d'affilée » au-dessus de la barre. */
  streak?: number
}

/** Cadre plein écran : en-tête (fermer + avancement), contenu, bas d'écran fixe. */
function LessonFrame({
  closeTo,
  progress,
  children,
  footer,
}: {
  closeTo: string
  progress: Progress | null
  children: ReactNode
  footer?: ReactNode
}) {
  const { t } = useI18n()
  let bar = null
  if (progress) {
    let percent = 0
    if (progress.total > 0) {
      percent = Math.round((progress.done * 100) / progress.total)
    }
    let row = null
    if ((progress.streak ?? 0) >= COMBO_MIN) {
      row = (
        <p
          data-testid="combo-row"
          className="combo-badge text-xs font-bold tracking-wide text-combo uppercase"
        >
          {t('lesson.combo.row', { n: progress.streak ?? 0 })}
        </p>
      )
    }
    bar = (
      <div className="flex flex-col gap-1">
        {row}
        <LessonProgressBar
          percent={percent}
          label={t('lesson.progress')}
          tier={progress.tier ?? 0}
          shine={progress.shine ?? 0}
        />
      </div>
    )
  }
  let bottom = null
  if (footer) {
    bottom = <div className="fixed inset-x-0 bottom-0 z-40">{footer}</div>
  }
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 bg-bg">
        <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-3 py-2 md:gap-5 md:px-6 md:py-5">
          <Link
            to={closeTo}
            aria-label={t('lesson.close')}
            className="grid size-11 shrink-0 place-items-center rounded-xl text-muted"
          >
            <IconClose />
          </Link>
          <div className="flex-1">{bar}</div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-4 pt-2 pb-72 md:pt-10">
        {children}
      </main>
      {bottom}
    </div>
  )
}

/**
 * Bas d'écran ordinaire, sur toute la largeur : un gros bouton à portée de
 * pouce ; sur grand écran, le bouton à droite.
 */
function Footer({ children }: { children: ReactNode }) {
  return (
    <div className="border-t-2 border-border bg-surface pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-5 pt-3 md:flex-row md:items-center md:justify-end md:gap-4 md:px-6 md:py-5 md:[&>button]:w-auto md:[&>button]:min-w-48">
        {children}
      </div>
    </div>
  )
}

type Phase = 'steps' | 'quiz' | 'end'

interface Checked {
  optionId: number
  answer: AnswerResult
}

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError && !error.isNetwork && error.status !== 0) {
    return error.message
  }
  return fallback
}

function LessonPlayer({ lesson }: { lesson: Lesson }) {
  const { t } = useI18n()
  const { user, updateUser } = useAuth()
  const [phase, setPhase] = useState<Phase>('steps')
  const [stepIndex, setStepIndex] = useState(0)
  const [flow, setFlow] = useState<QuizFlow>(() => startFlow([]))
  const [selected, setSelected] = useState<number | null>(null)
  const [checked, setChecked] = useState<Checked | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const closeTo = coursePath(lesson.course.slug)
  const questionIds: number[] = []
  for (const question of lesson.quiz) {
    questionIds.push(question.id)
  }
  const total = lesson.steps.length + lesson.quiz.length

  function toTop() {
    window.scrollTo({ top: 0 })
  }

  async function beginQuiz() {
    setBusy(true)
    setError('')
    try {
      await startQuiz(lesson.id)
      setFlow(startFlow(questionIds))
      setSelected(null)
      setChecked(null)
      setPhase('quiz')
      toTop()
    } catch (caught) {
      // Hors ligne : le QCM est corrigé par le serveur, il attend le réseau
      setError(errorMessage(caught, t('lesson.quiz_offline')))
    } finally {
      setBusy(false)
    }
  }

  function nextStep() {
    if (stepIndex < lesson.steps.length - 1) {
      setStepIndex(stepIndex + 1)
      toTop()
      return
    }
    void beginQuiz()
  }

  async function validate(questionId: number) {
    if (selected === null) {
      return
    }
    setBusy(true)
    setError('')
    try {
      const answer = await sendAnswer(lesson.id, questionId, selected)
      const next = recordAnswer(flow, selected, answer)
      if (answer.correct) {
        // Un peu plus haut à chaque bonne réponse de suite
        playSound('correct', pitchStep(next.streak))
        vibrate('correct')
      } else {
        playSound('wrong')
      }
      setFlow(next)
      setChecked({ optionId: selected, answer })
    } catch (caught) {
      // La même réponse pourra être renvoyée : le serveur ne la comptera qu'une fois.
      setError(errorMessage(caught, t('lesson.send_failed')))
    } finally {
      setBusy(false)
    }
  }

  function continueQuiz() {
    const next = nextQuestion(flow)
    setFlow(next)
    setSelected(null)
    setChecked(null)
    toTop()
    if (next.queue.length === 0 && next.result) {
      setPhase('end')
      if (next.result.passed) {
        playSound('done')
        vibrate('done')
        // Au retour sur le chemin, son nœud fera un éclat de lumière, et la
        // leçon débloquée par le serveur ouvrira son cadenas.
        markLessonDone(lesson.id, next.result.unlocked?.id ?? null)
      }
      // XP et série du serveur : le panneau et le profil sont à jour sans relire le compte
      if (next.result.rewards && user) {
        updateUser(withRewards(user, next.result.rewards))
      }
    }
  }

  function reread() {
    setStepIndex(0)
    setPhase('steps')
    setError('')
    toTop()
  }

  if (phase === 'end' && flow.result) {
    return (
      <LessonFrame
        closeTo={closeTo}
        progress={{ done: total, total, tier: comboTier(flow.streak) }}
      >
        <EndScreen
          result={flow.result}
          courseSlug={lesson.course.slug}
          questions={lesson.quiz}
          firstAnswers={flow.firstAnswers}
          retrying={busy}
          onRetry={() => void beginQuiz()}
          onReread={reread}
          guest={guestPrompt(user, flow.result.passed)}
        />
        <Alert>{error}</Alert>
      </LessonFrame>
    )
  }

  if (phase === 'quiz') {
    const questionId = flow.queue[0]
    const index = lesson.quiz.findIndex((item) => item.id === questionId)
    const question = lesson.quiz[index]
    if (!question) {
      return null
    }
    let position = t('lesson.question', { n: index + 1, total: lesson.quiz.length })
    if (isRetry(flow) && !checked) {
      position = t('lesson.retry_question')
    }

    let footer = (
      <Footer>
        <Alert>{error}</Alert>
        <Button
          onClick={() => void validate(question.id)}
          disabled={selected === null}
          loading={busy}
          className="w-full"
        >
          {t('lesson.check')}
        </Button>
      </Footer>
    )
    let shown = null
    // Reflet sur la barre après chaque bonne réponse
    let shine = 0
    if (checked && checked.answer.correct) {
      shine = flow.answers
    }
    if (checked) {
      shown = {
        optionId: checked.optionId,
        correct: checked.answer.correct,
        correctOptionId: checked.answer.correctOptionId,
      }
      let correctLabel = ''
      for (const option of question.options) {
        if (option.id === checked.answer.correctOptionId) {
          correctLabel = option.label
        }
      }
      footer = (
        <FeedbackBar
          key={flow.answers}
          correct={checked.answer.correct}
          count={flow.answers - 1}
          streak={flow.streak}
          correctLabel={correctLabel}
          explanation={checked.answer.explanation}
          onContinue={continueQuiz}
        />
      )
    }

    return (
      <LessonFrame
        closeTo={closeTo}
        progress={{
          done: lesson.steps.length + flow.resolved.length,
          total,
          tier: comboTier(flow.streak),
          shine,
          streak: flow.streak,
        }}
        footer={footer}
      >
        <h1 className="sr-only">{lesson.title}</h1>
        <p className="text-sm font-bold text-muted uppercase" aria-live="polite">
          {position}
        </p>
        <QuestionView
          key={`${question.id}-${flow.answers}`}
          question={question}
          selected={selected}
          checked={shown}
          onSelect={setSelected}
        />
      </LessonFrame>
    )
  }

  const step = lesson.steps[stepIndex]
  let label = t('common.continue')
  if (stepIndex === lesson.steps.length - 1) {
    label = t('lesson.start_quiz')
  }
  let stepView = null
  if (step) {
    stepView = <LessonStepView key={stepIndex} step={step} />
  }
  return (
    <LessonFrame
      closeTo={closeTo}
      progress={{ done: stepIndex, total }}
      footer={
        <Footer>
          <Alert>{error}</Alert>
          <Button onClick={nextStep} loading={busy} className="w-full">
            {label}
          </Button>
        </Footer>
      }
    >
      <p className="text-sm font-bold text-muted uppercase" aria-live="polite">
        {t('lesson.step', { n: stepIndex + 1, total: lesson.steps.length })}
      </p>
      <h1 className="text-2xl font-bold">{lesson.title}</h1>
      {stepView}
    </LessonFrame>
  )
}

/** Message plein écran (leçon verrouillée, cours pas suivi, introuvable). */
function LessonMessage({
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
    <LessonFrame closeTo={closeTo} progress={null}>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-muted">{text}</p>
        {action}
      </div>
    </LessonFrame>
  )
}

function LessonLoader({ lessonId }: { lessonId: number }) {
  // Une autre leçon s'ouvre : l'éclat de la précédente n'a plus de sens.
  useEffect(() => {
    clearLessonDone()
  }, [])
  const { t } = useI18n()
  const { user, refresh } = useAuth()
  const load = useCallback(() => fetchLesson(lessonId), [lessonId])
  const lesson = useLoad(load)
  const back = myCourseHref(user)

  // Invité : le serveur vient peut-être de compter cette leçon d'essai ; on
  // relit le compteur pour que l'écran de fin soit juste.
  const opened = lesson.data !== null && lesson.data !== undefined
  const isGuest = user !== null && user.isGuest
  useEffect(() => {
    if (opened && isGuest) {
      void refresh()
    }
  }, [opened, isGuest, refresh])

  if (lesson.loading) {
    return (
      <LessonFrame closeTo={back} progress={null}>
        <SkeletonCard label={t('lesson.loading')} lines={4} />
      </LessonFrame>
    )
  }
  if (lesson.data) {
    return <LessonPlayer lesson={lesson.data} />
  }
  const error = lesson.error
  const backLink = (
    <Link to={back} className={buttonClass('primary')}>
      {t('lesson.back')}
    </Link>
  )
  if (error && error.code === 'E_ACCOUNT_REQUIRED') {
    const suite = encodeURIComponent(lessonPath(lessonId))
    return (
      <LessonMessage
        closeTo={back}
        title={t('end.guest.required_title')}
        text={error.message}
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
  if (error && error.code === 'E_LOCKED') {
    return (
      <LessonMessage
        closeTo={back}
        title={t('lesson.locked_title')}
        text={error.message}
        action={backLink}
      />
    )
  }
  if (error && error.code === 'E_NOT_ENROLLED') {
    return (
      <LessonMessage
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
      <LessonMessage
        closeTo={back}
        title={t('lesson.not_found')}
        text={t('lesson.not_found_text')}
        action={backLink}
      />
    )
  }
  return (
    <LessonFrame closeTo={back} progress={null}>
      <NoConnection onRetry={lesson.reload} />
    </LessonFrame>
  )
}

/**
 * Leçon : /lecons/:id. Ouverte aux visiteurs (page prête pour le parcours
 * d'entrée) : en attendant les leçons sans compte, ils voient « Crée un profil ».
 */
export default function LessonPage() {
  const { t } = useI18n()
  const { user } = useAuth()
  const { id = '' } = useParams()
  const lessonId = Number(id)

  if (!user) {
    return (
      <LessonFrame closeTo={myCourseHref(null)} progress={null}>
        <p className="text-muted">{t('lesson.visitor_text')}</p>
        <VisitorCard />
      </LessonFrame>
    )
  }
  return <LessonLoader key={lessonId} lessonId={lessonId} />
}
