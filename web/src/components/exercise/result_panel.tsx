import { Link } from 'react-router'
import { useI18n } from '../../lib/i18n_context.tsx'
import { Markdown } from '../../lib/markdown.tsx'
import { skippedByTest, type Exercise, type ExerciseResult } from '../../lib/exercises.ts'
import { coursePath, exercisePath, lessonPath } from '../../lib/redirects.ts'
import { Button, buttonClass } from '../button.tsx'
import { IconCheck, IconClose } from '../icons.tsx'
import { Confetti, ScoreDigits, useCountUp } from '../lesson/effects.tsx'
import { LessonRetryArt } from '../art/lesson_end_art.tsx'
import { LevelUpArt } from '../art/level_up_art.tsx'
import { RewardsBlock } from '../lesson/rewards_block.tsx'

/**
 * Résultat d'une soumission, tel que le serveur l'a corrigé : score, liste
 * des vérifications (✓/✗, indice pour celles ratées), erreur du code JS.
 * Jamais la solution. Réussi : XP, série, niveau débloqué, saut de niveau
 * par test et étape suivante. Raté : « Réessayer » et « Revoir les leçons ».
 */
export function ResultPanel({
  exercise,
  result,
  onRetry,
}: {
  exercise: Exercise
  result: ExerciseResult
  onRetry: () => void
}) {
  const { t } = useI18n()
  const shownScore = useCountUp(result.score)

  let tone = 'text-error'
  let message = t('exercise.failed', { passScore: result.passScore })
  if (result.passed) {
    tone = 'text-success'
    message = t('exercise.passed')
  }

  let celebration = null
  if (result.passed) {
    celebration = <Confetti />
  }
  // Dessin : niveau franchi (terminé ou sauté par test), ou « on recommence » sans rouge
  let art = <LessonRetryArt className="mx-auto w-full max-w-56" />
  if (result.passed) {
    art = <LevelUpArt className="mx-auto w-full max-w-56" />
  }

  let skipped = null
  if (skippedByTest(exercise, result)) {
    skipped = <p className="font-bold">{t('exercise.skipped')}</p>
  }
  let unlocked = null
  if (result.levelUnlocked) {
    unlocked = (
      <p className="font-bold">
        {t('exercise.level_unlocked', { title: result.levelUnlocked.title })}
      </p>
    )
  }
  let completed = null
  if (result.courseCompleted) {
    completed = <p className="font-bold">{t('end.course_completed')}</p>
  }
  let rewards = null
  if (result.passed && result.rewards) {
    rewards = <RewardsBlock rewards={result.rewards} noneText={t('exercise.xp_none')} />
  }

  let error = null
  if (result.error) {
    error = (
      <div role="alert" className="rounded-xl border-2 border-error bg-surface p-4 text-left">
        <p className="font-bold text-error">{t('exercise.code_error')}</p>
        <pre className="mt-1 font-mono text-sm break-words whitespace-pre-wrap">
          {result.error.message}
        </pre>
      </div>
    )
  }

  const checks = []
  let index = 0
  for (const check of result.results) {
    let mark = <IconClose className="size-6 shrink-0 text-error" />
    let state = t('exercise.check_failed')
    if (check.passed) {
      mark = <IconCheck className="size-6 shrink-0 text-success" />
      state = t('exercise.check_passed')
    }
    let hint = null
    if (!check.passed && check.hint) {
      hint = (
        <p className="text-sm text-muted">
          <Markdown text={check.hint} />
        </p>
      )
    }
    checks.push(
      <li key={index} className="flex gap-3 rounded-xl border-2 border-border bg-surface p-3">
        {mark}
        <div className="flex min-w-0 flex-col gap-1">
          <p>
            <span className="sr-only">{state} : </span>
            <Markdown text={check.label} />
          </p>
          {hint}
        </div>
      </li>
    )
    index++
  }

  const actions = []
  if (result.passed) {
    if (result.next && result.next.type === 'lesson') {
      actions.push(
        <Link key="next" to={lessonPath(result.next.id)} className={buttonClass('primary')}>
          {t('exercise.next_lesson')}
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
      <Button key="retry" onClick={onRetry}>
        {t('end.retry')}
      </Button>,
      <Link
        key="lessons"
        to={coursePath(exercise.course.slug)}
        className={buttonClass('secondary')}
      >
        {t('exercise.review_lessons')}
      </Link>
    )
  }
  let backVariant: 'primary' | 'secondary' = 'secondary'
  if (actions.length === 0) {
    backVariant = 'primary'
  }
  if (result.passed) {
    actions.push(
      <Link key="back" to={coursePath(exercise.course.slug)} className={buttonClass(backVariant)}>
        {t('end.back')}
      </Link>
    )
  }

  return (
    <section
      aria-labelledby="result-title"
      className="flex flex-col gap-5 text-center"
      data-testid="exercise-result"
    >
      {celebration}
      {art}
      <div className="flex flex-col items-center gap-2" role="status">
        <p className="sr-only">
          {t('exercise.score_sr', {
            score: result.score,
            passed: result.passedCount,
            total: result.total,
          })}
        </p>
        <p
          className={`text-5xl font-bold tabular-nums ${tone}`}
          aria-hidden="true"
          data-testid="score"
        >
          <ScoreDigits value={shownScore} /> %
        </p>
        <p className="text-muted" aria-hidden="true">
          {t('exercise.checks_count', { passed: result.passedCount, total: result.total })}
        </p>
        <h2 id="result-title" className="text-2xl font-bold">
          {message}
        </h2>
        {skipped}
        {unlocked}
        {completed}
      </div>
      {rewards}
      {error}
      <ul className="flex flex-col gap-2 text-left">{checks}</ul>
      <div className="flex flex-col gap-3">{actions}</div>
    </section>
  )
}
