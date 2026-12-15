import { useEffect, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router'
import { api } from '../lib/api.ts'
import { useAuth, useUser } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { isMessageKey } from '../lib/i18n.ts'
import { homeFor } from '../lib/redirects.ts'
import { useSubmit } from '../lib/use_submit.ts'
import type { Data } from '../lib/types.ts'
import { Logo } from '../components/logo.tsx'
import { Alert } from '../components/alert.tsx'
import { Button } from '../components/button.tsx'
import { SkeletonCard } from '../components/skeleton.tsx'
import { NoConnection } from '../components/no_connection.tsx'
import { OnboardingIcon } from '../components/onboarding_icons.tsx'

/** Les 4 questions, dans l'ordre. Les valeurs possibles viennent de l'API. */
export const QUESTIONS = ['goal', 'experience', 'dailyMinutes', 'source'] as const
export type Question = (typeof QUESTIONS)[number]
type Choice = string | number
type Choices = Record<Question, Choice[]>
type Answers = Partial<Record<Question, Choice>>

interface OnboardingResponse {
  choices: Choices
}

/** Libellé d'une réponse, dans la langue de l'élève. */
function useChoiceLabel() {
  const { t } = useI18n()
  return (question: Question, choice: Choice): string => {
    if (question === 'dailyMinutes') {
      return t('onboarding.dailyMinutes.option', { n: choice })
    }
    const key = `onboarding.${question}.${choice}`
    if (isMessageKey(key)) {
      return t(key)
    }
    return String(choice)
  }
}

/**
 * Onboarding : une question par écran, « Passer » partout.
 * À la fin, une seule requête (PUT /api/onboarding) avec les réponses données.
 */
export default function Onboarding() {
  const { t } = useI18n()
  const { refresh } = useAuth()
  const user = useUser()
  const label = useChoiceLabel()
  const { submitting, error, run } = useSubmit()
  const [choices, setChoices] = useState<Choices | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})

  useEffect(() => {
    let active = true
    api
      .get<Data<OnboardingResponse>>('/onboarding')
      .then((response) => {
        if (active) {
          setChoices(response.data.choices)
          setLoadError(false)
        }
      })
      .catch(() => {
        if (active) {
          setLoadError(true)
        }
      })
    return () => {
      active = false
    }
  }, [attempt])

  if (user.onboardingCompletedAt !== null) {
    return <Navigate to={homeFor(user)} replace />
  }

  async function finish(final: Answers) {
    await run(async () => {
      await api.put('/onboarding', final)
      // La garde envoie vers le cours dès que le compte est relu.
      await refresh()
    })
  }

  function next(final: Answers) {
    if (index < QUESTIONS.length - 1) {
      setIndex(index + 1)
      return
    }
    void finish(final)
  }

  function skip() {
    const question = QUESTIONS[index]
    const final: Answers = { ...answers }
    if (question) {
      delete final[question]
    }
    setAnswers(final)
    next(final)
  }

  let body: ReactNode
  if (loadError) {
    body = <NoConnection onRetry={() => setAttempt(attempt + 1)} />
  } else if (!choices) {
    body = <SkeletonCard label={t('common.loading')} lines={4} />
  } else {
    const question = QUESTIONS[index] ?? 'goal'
    const options = []
    for (const choice of choices[question]) {
      const selected = answers[question] === choice
      let style = 'border-border bg-surface'
      if (selected) {
        style = 'border-primary bg-surface-2'
      }
      options.push(
        <li key={String(choice)}>
          <button
            type="button"
            aria-pressed={selected}
            onClick={() => setAnswers({ ...answers, [question]: choice })}
            className={`flex min-h-12 w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left font-semibold ${style}`}
          >
            <OnboardingIcon
              question={question}
              choice={choice}
              className="size-6 shrink-0 text-primary"
            />
            <span>{label(question, choice)}</span>
          </button>
        </li>
      )
    }
    let nextLabel = t('common.continue')
    if (index === QUESTIONS.length - 1) {
      nextLabel = t('onboarding.finish')
    }
    let back = null
    if (index > 0) {
      back = (
        <button
          type="button"
          onClick={() => setIndex(index - 1)}
          className="font-semibold text-link underline"
        >
          {t('common.back')}
        </button>
      )
    }
    const titleKey = `onboarding.${question}.title`
    let title = ''
    if (isMessageKey(titleKey)) {
      title = t(titleKey)
    }
    body = (
      <section aria-labelledby="question-title" className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-muted">
            {t('onboarding.step', { n: index + 1, total: QUESTIONS.length })}
          </p>
          <div
            className="h-2 overflow-hidden rounded-full bg-surface-2"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={QUESTIONS.length}
            aria-valuenow={index + 1}
            aria-label={t('onboarding.step', { n: index + 1, total: QUESTIONS.length })}
          >
            <div
              className="h-full rounded-full bg-accent transition-[width]"
              style={{ width: `${((index + 1) / QUESTIONS.length) * 100}%` }}
            />
          </div>
        </div>
        <h2 id="question-title" className="text-xl font-bold">
          {title}
        </h2>
        <ul className="flex flex-col gap-2">{options}</ul>
        <Alert>{error}</Alert>
        <Button
          onClick={() => next(answers)}
          disabled={answers[question] === undefined}
          loading={submitting}
        >
          {nextLabel}
        </Button>
        <Button variant="secondary" onClick={skip} disabled={submitting}>
          {t('common.skip')}
        </Button>
        {back}
      </section>
    )
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-6 px-5 pt-6 pb-10">
      <Logo className="h-10 self-center" />
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">{t('onboarding.title')}</h1>
        <p className="text-muted">{t('onboarding.intro')}</p>
      </div>
      {body}
    </main>
  )
}
