import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { useI18n } from '../../lib/i18n_context.tsx'
import { Markdown } from '../../lib/markdown.tsx'
import type { FirstAnswer } from '../../lib/quiz_flow.ts'
import { coursePath, exercisePath, lessonPath, PATHS } from '../../lib/redirects.ts'
import type { GuestPrompt } from '../../lib/guest_prompt.ts'
import type { QuizQuestion, QuizResult } from '../../lib/types.ts'
import { Button, buttonClass } from '../button.tsx'
import { IconCheck, IconClose } from '../icons.tsx'
import { Confetti, ScoreDigits, useCountUp } from './effects.tsx'
import { RewardsBlock } from './rewards_block.tsx'
import { LessonRetryArt, LessonVictoryArt } from '../art/lesson_end_art.tsx'
import { InstallCard } from '../install.tsx'
import { useAuth } from '../../lib/auth_context.tsx'
import { prefetchNextLesson } from '../../lib/prefetch.ts'

function labelOf(question: QuizQuestion, optionId: number): string {
  for (const option of question.options) {
    if (option.id === optionId) {
      return option.label
    }
  }
  return ''
}

/** « Revoir mes réponses » : chaque question, sa première réponse, la bonne, l'explication. */
function Review({
  questions,
  firstAnswers,
}: {
  questions: QuizQuestion[]
  firstAnswers: Record<number, FirstAnswer>
}) {
  const { t } = useI18n()
  const items = []
  for (const question of questions) {
    const answer = firstAnswers[question.id]
    if (!answer) {
      continue
    }
    let mark = <IconClose className="size-6 shrink-0 text-error" />
    let state = t('end.wrong')
    let right: ReactNode = (
      <p>
        <Markdown
          text={t('end.right_answer', { answer: labelOf(question, answer.correctOptionId) })}
        />
      </p>
    )
    if (answer.correct) {
      mark = <IconCheck className="size-6 shrink-0 text-success" />
      state = t('end.correct')
      right = null
    }
    let explanation = null
    if (answer.explanation) {
      explanation = (
        <p className="text-muted">
          <Markdown text={answer.explanation} />
        </p>
      )
    }
    items.push(
      <li
        key={question.id}
        className="flex gap-3 rounded-2xl border-2 border-border bg-surface p-4"
      >
        {mark}
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-bold">
            <span className="sr-only">{state} : </span>
            <Markdown text={question.question} />
          </p>
          <p>
            <Markdown text={t('end.your_answer', { answer: labelOf(question, answer.optionId) })} />
          </p>
          {right}
          {explanation}
        </div>
      </li>
    )
  }
  return <ol className="flex flex-col gap-3">{items}</ol>
}

/**
 * Écran de fin de leçon : score (premières réponses), message selon le
 * résultat, XP et série gagnés (élève), « Revoir mes réponses », puis la
 * suite. Un invité voit à la place l'invitation à créer son profil.
 */
export function EndScreen({
  result,
  courseSlug,
  questions,
  firstAnswers,
  retrying,
  onRetry,
  onReread,
  guest = null,
}: {
  result: QuizResult
  courseSlug: string
  questions: QuizQuestion[]
  firstAnswers: Record<number, FirstAnswer>
  retrying: boolean
  onRetry: () => void
  onReread: () => void
  /** Invité, leçon réussie : inviter à créer un profil (voir lib/guest_prompt.ts). */
  guest?: GuestPrompt
}) {
  const { t } = useI18n()
  const { user } = useAuth()
  const [reviewing, setReviewing] = useState(false)
  // « Plus tard » : l'invité garde la suite habituelle (leçon suivante…)
  const [later, setLater] = useState(false)
  // Le score monte de 0 à sa valeur (sauf si moins de mouvement demandé)
  const shownScore = useCountUp(result.score)

  let message = t('end.failed', { passScore: result.passScore })
  let tone = 'text-error'
  if (result.passed) {
    tone = 'text-success'
    message = t('end.passed')
    if (result.score === 100) {
      message = t('end.perfect')
    }
  }

  // Leçon réussie : la suivante est gardée pour le hors ligne
  const passed = result.passed
  const next = result.next
  useEffect(() => {
    if (passed) {
      prefetchNextLesson(user, next)
    }
  }, [passed, next, user])

  // Élève (pas un invité, qui voit « Créer un profil ») : proposer d'installer l'app
  let install = null
  if (result.passed && user && !user.isGuest) {
    install = <InstallCard />
  }

  // Leçon réussie : confettis légers (le son de victoire part avec l'écran)
  let celebration = null
  if (result.passed) {
    celebration = <Confetti />
  }
  // Dessin (docs/design.md, section 14) : victoire, ou « on recommence » sans rouge
  let art = <LessonRetryArt className="mx-auto w-full max-w-56" />
  if (result.passed) {
    art = <LessonVictoryArt className="mx-auto w-full max-w-56" />
  }

  let unlocked = null
  if (result.unlocked) {
    unlocked = <p className="font-bold">{t('end.unlocked', { title: result.unlocked.title })}</p>
  }
  // XP et série (élève, leçon réussie) : le serveur ne les envoie qu'alors
  let rewards = null
  if (result.passed && result.rewards) {
    rewards = <RewardsBlock rewards={result.rewards} />
  }
  let completed = null
  if (result.courseCompleted) {
    completed = <p className="font-bold">{t('end.course_completed')}</p>
  }

  const actions = []
  if (result.passed) {
    if (result.next && result.next.type === 'lesson') {
      actions.push(
        <Link key="next" to={lessonPath(result.next.id)} className={buttonClass('primary')}>
          {t('end.next_lesson')}
        </Link>
      )
    } else if (result.next && result.next.type === 'exercise') {
      actions.push(
        <Link key="next" to={exercisePath(result.next.id)} className={buttonClass('primary')}>
          {t('end.next_test')}
        </Link>
      )
    }
  } else {
    actions.push(
      <Button key="retry" onClick={onRetry} loading={retrying}>
        {t('end.retry')}
      </Button>,
      <Button key="reread" variant="secondary" onClick={onReread}>
        {t('end.reread')}
      </Button>
    )
  }
  let backVariant: 'primary' | 'secondary' = 'secondary'
  if (actions.length === 0) {
    backVariant = 'primary'
  }
  actions.push(
    <Link key="back" to={coursePath(courseSlug)} className={buttonClass(backVariant)}>
      {t('end.back')}
    </Link>
  )

  // Invité : après l'inscription, il reprend là où il en était.
  let resume = coursePath(courseSlug)
  if (result.next && result.next.type === 'lesson') {
    resume = lessonPath(result.next.id)
  }
  const suite = encodeURIComponent(resume)
  let prompt = null
  if (guest === 'suggest' && !later) {
    prompt = (
      <GuestPromptCard title={t('end.guest.suggest_title')} text={t('end.guest.suggest_text')}>
        <Link to={`${PATHS.signup}?suite=${suite}`} className={buttonClass('primary')}>
          {t('guest.signup')}
        </Link>
        <Button variant="secondary" onClick={() => setLater(true)}>
          {t('end.guest.later')}
        </Button>
      </GuestPromptCard>
    )
  }
  if (guest === 'required') {
    prompt = (
      <GuestPromptCard title={t('end.guest.required_title')} text={t('end.guest.required_text')}>
        <Link to={`${PATHS.signup}?suite=${suite}`} className={buttonClass('primary')}>
          {t('guest.signup')}
        </Link>
        <Link to={`${PATHS.login}?suite=${suite}`} className={buttonClass('secondary')}>
          {t('home.login')}
        </Link>
        <Link to={coursePath(courseSlug)} className="font-bold text-link underline">
          {t('end.back')}
        </Link>
      </GuestPromptCard>
    )
  }
  let actionList = <div className="flex flex-col gap-3">{actions}</div>
  if (prompt) {
    actionList = prompt
  }

  let review = null
  let reviewLabel = t('end.review')
  if (reviewing) {
    reviewLabel = t('end.hide_review')
    review = <Review questions={questions} firstAnswers={firstAnswers} />
  }

  return (
    <div className="flex flex-col gap-6 text-center">
      {celebration}
      {art}
      <div className="flex flex-col items-center gap-2" role="status">
        <p className="sr-only">{t('end.score_sr', { score: result.score })}</p>
        <p className="text-muted" aria-hidden="true">
          {t('end.score_label')}
        </p>
        <p
          className={`text-6xl font-bold tabular-nums ${tone}`}
          aria-hidden="true"
          data-testid="score"
        >
          <ScoreDigits value={shownScore} /> %
        </p>
        <h1 className="text-2xl font-bold">{message}</h1>
        {unlocked}
        {completed}
      </div>
      {rewards}
      <button
        type="button"
        aria-expanded={reviewing}
        onClick={() => setReviewing(!reviewing)}
        className="self-center font-bold text-link underline"
      >
        {reviewLabel}
      </button>
      <div className="text-left">{review}</div>
      {actionList}
      {install}
    </div>
  )
}

/** Carte « crée ton profil » de l'écran de fin d'un invité. */
function GuestPromptCard({
  title,
  text,
  children,
}: {
  title: string
  text: string
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby="guest-prompt"
      className="flex flex-col gap-3 rounded-2xl border-2 border-accent bg-surface p-5"
    >
      <h2 id="guest-prompt" className="text-xl font-bold">
        {title}
      </h2>
      <p className="text-muted">{text}</p>
      {children}
    </section>
  )
}
