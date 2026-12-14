import { useState, type ReactNode } from 'react'
import { useI18n } from '../../lib/i18n_context.tsx'
import { isMessageKey } from '../../lib/i18n.ts'
import { plural } from '../../lib/plural.ts'
import {
  ONBOARDING_QUESTIONS,
  percentOf,
  type AdminStats,
  type OnboardingQuestion,
} from '../../lib/admin_stats.ts'
import { LanguageTag, Meter, StatsCard, Tile } from './stats_card.tsx'

/** Titre d'un cours à partir de son slug et de sa langue (le slug s'il est inconnu). */
function courseTitle(stats: AdminStats, slug: string, language: string): string {
  for (const course of stats.courses) {
    if (course.slug === slug && course.language === language) {
      return course.title
    }
  }
  return slug
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="text-muted">{children}</p>
}

/** Liste classée (1, 2, 3…) : une ligne par entrée. */
function Ranking({ children }: { children: ReactNode[] }) {
  return <ol className="flex flex-col divide-y-2 divide-border">{children}</ol>
}

function RankingItem({ children, figure }: { children: ReactNode; figure: ReactNode }) {
  return (
    <li className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex min-w-0 flex-col gap-0.5">{children}</div>
      <div className="flex shrink-0 flex-col items-end text-right">{figure}</div>
    </li>
  )
}

/** Vue d'ensemble : 4 chiffres en grille 2 × 2. */
export function OverviewCard({ stats }: { stats: AdminStats }) {
  const { t } = useI18n()
  const { users } = stats
  return (
    <StatsCard id="stats-overview" title={t('stats.overview')}>
      <div className="grid grid-cols-2 gap-3">
        <Tile value={users.total} label={t('stats.users_total')} />
        <Tile value={users.newLast7Days} label={t('stats.users_7')} />
        <Tile value={users.newLast30Days} label={t('stats.users_30')} />
        <Tile
          value={`${percentOf(users.onboardingCompleted, users.total)} %`}
          label={t('stats.onboarding_done')}
        />
      </div>
    </StatsCard>
  )
}

/** Invités : combien en ce moment, combien sont devenus élèves sur 30 jours. */
export function GuestsCard({ stats }: { stats: AdminStats }) {
  const { t } = useI18n()
  const { guests } = stats
  return (
    <StatsCard id="stats-guests" title={t('stats.guests')}>
      <div className="grid grid-cols-2 gap-3">
        <Tile value={guests.current} label={t('stats.guests_current')} />
        <Tile
          value={`${guests.conversionRate} %`}
          label={t('stats.guests_converted', {
            converted: guests.convertedLast30Days,
            started: guests.startedLast30Days,
          })}
        />
      </div>
    </StatsCard>
  )
}

/** Par cours : inscrits, progression moyenne, terminés. */
export function CoursesCard({ stats }: { stats: AdminStats }) {
  const { t, locale } = useI18n()
  const items = []
  for (const course of stats.courses) {
    let progress = <p className="text-sm text-muted">{t('stats.no_learners')}</p>
    if (course.averagePercent !== null) {
      progress = (
        <div className="flex flex-col gap-1">
          <p className="text-sm">{t('stats.average', { percent: course.averagePercent })}</p>
          <Meter percent={course.averagePercent} />
        </div>
      )
    }
    items.push(
      <li key={`${course.slug}-${course.language}`} className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 font-bold">
            {course.title}
            <LanguageTag language={course.language} />
          </span>
          <span className="text-sm text-muted">
            {t(`stats.enrolled_${plural(locale, course.enrollments)}`, {
              count: course.enrollments,
            })}
          </span>
        </div>
        {progress}
        <p className="text-sm text-muted">
          {t(`stats.completed_${plural(locale, course.completed)}`, { count: course.completed })}
        </p>
      </li>
    )
  }
  let body = <Empty>{t('stats.empty')}</Empty>
  if (items.length > 0) {
    body = <ul className="flex flex-col gap-5">{items}</ul>
  }
  return (
    <StatsCard id="stats-courses" title={t('stats.courses')}>
      {body}
    </StatsCard>
  )
}

/** Abandons : les étapes où les élèves inactifs se sont arrêtés. */
export function DropOffsCard({ stats }: { stats: AdminStats }) {
  const { t, locale } = useI18n()
  const { dropOffs } = stats
  const items = []
  for (const step of dropOffs.steps) {
    let type = t('stats.step_lesson')
    if (step.type === 'exercise') {
      type = t('stats.step_exercise')
    }
    items.push(
      <RankingItem
        key={`${step.course}-${step.language}-${step.type}-${step.title}`}
        figure={
          <span className="font-bold">
            {t(`stats.learners_${plural(locale, step.learners)}`, { count: step.learners })}
          </span>
        }
      >
        <span className="font-semibold">{step.title}</span>
        <span className="text-sm text-muted">
          {type} · {courseTitle(stats, step.course, step.language)}
        </span>
      </RankingItem>
    )
  }
  let body = <Empty>{t('stats.no_dropoffs')}</Empty>
  if (items.length > 0) {
    body = (
      <>
        <p className="text-sm text-muted">
          {t(`stats.dropoffs_intro_${plural(locale, dropOffs.inactiveLearners)}`, {
            count: dropOffs.inactiveLearners,
            days: dropOffs.inactiveDays,
          })}
        </p>
        <Ranking>{items}</Ranking>
      </>
    )
  }
  return (
    <StatsCard id="stats-dropoffs" title={t('stats.dropoffs')}>
      {body}
    </StatsCard>
  )
}

/** Moins de N essais : pas de classement, pour ne pas tirer de conclusion de 2 réponses. */
function FewData({ minAttempts }: { minAttempts: number }) {
  const { t } = useI18n()
  return (
    <p className="flex flex-col">
      <span className="font-bold">{t('stats.few_data')}</span>
      <span className="text-sm text-muted">{t('stats.few_data_hint', { count: minAttempts })}</span>
    </p>
  )
}

function Attempts({ count }: { count: number }) {
  const { t, locale } = useI18n()
  return (
    <span className="text-xs text-muted">
      {t(`stats.attempts_${plural(locale, count)}`, { count })}
    </span>
  )
}

/** QCM les plus ratés (classés par le serveur, à partir de rankingMinAttempts essais). */
export function FailedQuizzesCard({ stats }: { stats: AdminStats }) {
  const { t } = useI18n()
  const items = []
  for (const quiz of stats.failedQuizzes) {
    items.push(
      <RankingItem
        key={`${quiz.course}-${quiz.language}-${quiz.lesson}`}
        figure={
          <>
            <span className="text-lg font-bold">
              {t('stats.failure_rate', { rate: quiz.failureRate })}
            </span>
            <Attempts count={quiz.attempts} />
          </>
        }
      >
        <span className="font-semibold">{quiz.lesson}</span>
        <span className="text-sm text-muted">{courseTitle(stats, quiz.course, quiz.language)}</span>
      </RankingItem>
    )
  }
  let body = <FewData minAttempts={stats.rankingMinAttempts} />
  if (items.length > 0) {
    body = <Ranking>{items}</Ranking>
  }
  return (
    <StatsCard id="stats-quizzes" title={t('stats.failed_quizzes')}>
      {body}
    </StatsCard>
  )
}

/** Texte d'une question : coupé à 2 lignes, un tap l'affiche en entier. */
function QuestionText({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  let clamp = 'line-clamp-2'
  if (open) {
    clamp = ''
  }
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={() => setOpen(!open)}
      className={`text-left font-semibold ${clamp}`}
    >
      {text}
    </button>
  )
}

/** Questions les plus manquées (même seuil que les QCM). */
export function MissedQuestionsCard({ stats }: { stats: AdminStats }) {
  const { t } = useI18n()
  const items = []
  for (const question of stats.missedQuestions) {
    items.push(
      <RankingItem
        key={`${question.course}-${question.language}-${question.lesson}-${question.question}`}
        figure={
          <>
            <span className="text-lg font-bold">
              {t('stats.error_rate', { rate: question.errorRate })}
            </span>
            <Attempts count={question.attempts} />
          </>
        }
      >
        <QuestionText text={question.question} />
        <span className="text-sm text-muted">
          {question.lesson} · {courseTitle(stats, question.course, question.language)}
        </span>
      </RankingItem>
    )
  }
  let body = <FewData minAttempts={stats.rankingMinAttempts} />
  if (items.length > 0) {
    body = <Ranking>{items}</Ranking>
  }
  return (
    <StatsCard id="stats-questions" title={t('stats.missed_questions')}>
      {body}
    </StatsCard>
  )
}

/** Libellé d'une réponse d'onboarding (la valeur brute si le texte manque). */
function answerLabel(
  t: ReturnType<typeof useI18n>['t'],
  question: OnboardingQuestion,
  value: string
): string {
  if (question === 'dailyMinutes') {
    return t('settings.minutes', { n: value })
  }
  const key = `onboarding.${question}.${value}`
  if (isMessageKey(key)) {
    return t(key)
  }
  return value
}

/** Réponses d'onboarding : une barre par réponse, en % des élèves qui ont répondu. */
export function OnboardingCard({ stats }: { stats: AdminStats }) {
  const { t, locale } = useI18n()
  const groups = []
  for (const question of ONBOARDING_QUESTIONS) {
    const answers = stats.onboarding[question]
    let answered = 0
    for (const count of Object.values(answers.counts)) {
      answered += count
    }
    const rows = []
    for (const [value, count] of Object.entries(answers.counts)) {
      const percent = percentOf(count, answered)
      rows.push(
        <li key={value} className="flex flex-col gap-1">
          <div className="flex justify-between gap-3 text-sm">
            <span>{answerLabel(t, question, value)}</span>
            <span className="shrink-0 font-bold">{percent} %</span>
          </div>
          <Meter percent={percent} />
        </li>
      )
    }
    const titleKey = `onboarding.${question}.title`
    let title: string = question
    if (isMessageKey(titleKey)) {
      title = t(titleKey)
    }
    groups.push(
      <div key={question} className="flex flex-col gap-3">
        <h3 className="font-bold">{title}</h3>
        <p className="text-sm text-muted">
          {t(`stats.answers_${plural(locale, answered)}`, { count: answered })} ·{' '}
          {t('stats.not_answered', { count: answers.notAnswered })}
        </p>
        <ul className="flex flex-col gap-2">{rows}</ul>
      </div>
    )
  }
  return (
    <StatsCard id="stats-onboarding" title={t('stats.onboarding')}>
      <div className="flex flex-col gap-6">{groups}</div>
    </StatsCard>
  )
}
