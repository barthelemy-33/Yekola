import type { Locale } from '../i18n/types.ts'

/** Compte renvoyé par l'API (UserTransformer), dans `data`. */
export interface User {
  id: number
  /** null pour un invité (« Continuer » sur l'accueil). */
  fullName: string | null
  email: string | null
  role: 'user' | 'admin'
  locale: Locale
  onboardingCompletedAt: string | null
  createdAt: string
  emailVerified: boolean
  hasPassword: boolean
  googleLinked: boolean
  /** Compte invité : lié à ce navigateur, 2 leçons d'essai au total. */
  isGuest: boolean
  /** Leçons d'essai qui restent à un invité (2, 1 ou 0) ; null pour un vrai compte. */
  guestLessonsLeft: number | null
  /** Fuseau horaire (IANA) : le jour de la série est celui de l'élève. */
  timezone: string
  /** XP total, calculé par le serveur ; null pour un invité. */
  xp: number | null
  /** Série vue aujourd'hui ; null pour un invité. */
  streak: Streak | null
  /**
   * Avatar (lib/avatar.ts) ; null : initiale dans un cercle. Toujours null
   * pour un invité. Absent d'une ancienne copie gardée hors ligne.
   */
  avatar?: number[] | null
}

/** Série de jours (GET /api/auth/me). */
export interface Streak {
  /** Jours de suite (0 si la série est cassée). */
  count: number
  best: number
  /** Objectif choisi : 7, 14 ou 30 jours, ou aucun. */
  goal: StreakGoal | null
  /** Une leçon déjà réussie aujourd'hui. */
  doneToday: boolean
}

export const STREAK_GOALS = [7, 14, 30] as const
export type StreakGoal = (typeof STREAK_GOALS)[number]

/** XP et série gagnés à la fin d'un QCM réussi (null : raté, ou invité). */
export interface Rewards {
  xpGained: number
  xpTotal: number
  streak: {
    count: number
    best: number
    goal: StreakGoal | null
    /** La série vient de gagner un jour. */
    extended: boolean
    /** L'objectif vient d'être atteint (ce jour-ci). */
    goalReached: boolean
  }
}

/** Enveloppe des réponses de l'API (serialize). */
export interface Data<T> {
  data: T
}

/* ---------- Cours (GET /api/courses, GET /api/courses/:slug) ---------- */

export type CourseCategory = 'programmation' | 'bureautique'
export type Difficulty = 'debutant' | 'intermediaire' | 'difficile'
export type LessonKind = 'intro' | 'rappel' | 'lecon'
export type ItemStatus = 'locked' | 'open' | 'completed'
export type LevelStatus = 'locked' | 'open' | 'validated'

/** Un cours du catalogue (aucun contenu de leçon). */
export interface CourseSummary {
  slug: string
  category: CourseCategory
  title: string
  description: string
  icon: string | null
  lessonsCount: number
  enrolled: boolean
  /** Progression si l'élève suit le cours, null sinon. */
  percent: number | null
}

export interface PlanLesson {
  id: number
  title: string
  kind: LessonKind
  position: number
  status: ItemStatus
  /** Nombre d'étapes de la leçon. */
  stepsCount: number
  /** Déjà ouverte par l'élève (toujours faux en aperçu). */
  started: boolean
}

export interface PlanExercise {
  id: number
  title: string
  status: ItemStatus
}

export interface PlanLevel {
  difficulty: Difficulty
  title: string
  position: number
  status: LevelStatus
  validationMethod: 'termine' | 'saute_par_test' | null
  lessons: PlanLesson[]
  exercise: PlanExercise | null
}

export interface NextStep {
  type: 'lesson' | 'exercise'
  id: number
  title: string
}

/**
 * Plan d'un cours. `preview` : visiteur ou élève pas inscrit, les états sont
 * ceux d'un nouvel élève (aperçu du chemin).
 */
export interface CoursePlan {
  slug: string
  category: CourseCategory
  title: string
  description: string
  icon: string | null
  enrolled: boolean
  startedAt: string | null
  preview: boolean
  progress: { percent: number; next: NextStep | null; courseCompleted: boolean }
  levels: PlanLevel[]
}

/* ---------- Leçon (GET /api/lessons/:id) et QCM ---------- */

export interface LessonStep {
  position: number
  type: 'explication' | 'exemple'
  content: string
  code: string | null
  codeLanguage: 'html' | 'css' | 'js' | null
}

export interface QuizQuestion {
  id: number
  question: string
  position: number
  options: { id: number; label: string }[]
}

export interface LessonProgress {
  attempts: number
  bestScore: number | null
  completedAt: string | null
}

export interface Lesson {
  id: number
  title: string
  kind: LessonKind
  position: number
  quizPassScore: number
  course: { slug: string; title: string }
  level: { difficulty: Difficulty; title: string }
  steps: LessonStep[]
  quiz: QuizQuestion[]
  progress: LessonProgress | null
}

/** Résultat du QCM, renvoyé avec la réponse qui le termine. */
export interface QuizResult {
  passed: boolean
  score: number
  passScore: number
  correctCount: number
  total: number
  results: {
    questionId: number
    correct: boolean
    explanation: string | null
    correctOptionId: number
  }[]
  progress: LessonProgress
  next: NextStep | null
  courseCompleted: boolean
  unlocked: { id: number; title: string } | null
  rewards: Rewards | null
}

/** Correction d'une réponse (POST /api/lessons/:id/quiz/answer). */
export interface AnswerResult {
  questionId: number
  correct: boolean
  correctOptionId: number
  explanation: string | null
  counted: boolean
  remaining: number
  result: QuizResult | null
}
