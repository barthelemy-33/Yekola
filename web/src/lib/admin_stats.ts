import { api } from './api.ts'
import type { Data } from './types.ts'

/** Réponse de GET /api/admin/stats : uniquement des chiffres agrégés. */
export interface AdminStats {
  users: {
    total: number
    newLast7Days: number
    newLast30Days: number
    onboardingCompleted: number
  }
  /** 30 jours, aujourd'hui compris (date au format AAAA-MM-JJ). */
  signupsPerDay: { date: string; count: number }[]
  /** 12 semaines, chacune repérée par son lundi. */
  signupsPerWeek: { week: string; count: number }[]
  guests: {
    current: number
    startedLast30Days: number
    convertedLast30Days: number
    conversionRate: number
  }
  courses: {
    slug: string
    language: string
    title: string
    enrollments: number
    /** null quand personne ne suit le cours. */
    averagePercent: number | null
    completed: number
  }[]
  dropOffs: {
    inactiveDays: number
    inactiveLearners: number
    steps: {
      course: string
      language: string
      type: 'lesson' | 'exercise'
      title: string
      learners: number
    }[]
  }
  failedQuizzes: {
    course: string
    language: string
    lesson: string
    attempts: number
    failedAttempts: number
    failureRate: number
  }[]
  missedQuestions: {
    course: string
    language: string
    lesson: string
    question: string
    attempts: number
    wrong: number
    errorRate: number
  }[]
  /** Les deux classements ci-dessus ne gardent que ce nombre d'essais ou plus. */
  rankingMinAttempts: number
  onboarding: Record<OnboardingQuestion, { counts: Record<string, number>; notAnswered: number }>
}

export type OnboardingQuestion = 'goal' | 'experience' | 'dailyMinutes' | 'source'

export const ONBOARDING_QUESTIONS: OnboardingQuestion[] = [
  'goal',
  'experience',
  'dailyMinutes',
  'source',
]

export async function fetchAdminStats(): Promise<AdminStats> {
  return (await api.get<Data<AdminStats>>('/admin/stats')).data
}

/** Pourcentage arrondi (0 quand il n'y a rien à diviser). */
export function percentOf(part: number, total: number): number {
  if (total === 0) {
    return 0
  }
  return Math.round((part * 100) / total)
}

/** Une barre du graphique des inscriptions. */
export interface Bar {
  /** Date AAAA-MM-JJ (le jour, ou le lundi de la semaine). */
  date: string
  count: number
}

/** Total et meilleure barre (la plus récente en cas d'égalité) ; null si tout est à 0. */
export function summarize(bars: Bar[]): { total: number; best: Bar | null } {
  let total = 0
  let best: Bar | null = null
  for (const bar of bars) {
    total += bar.count
    if (bar.count > 0 && (best === null || bar.count >= best.count)) {
      best = bar
    }
  }
  return { total, best }
}

/** « 3 déc. » : la date est lue telle quelle, sans décalage de fuseau. */
export function shortDate(date: string, locale: string): string {
  const [year, month, day] = date.split('-').map(Number)
  const value = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1))
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(value)
}
