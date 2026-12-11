import type { Locale } from '../i18n/types.ts'

/** Compte renvoyé par l'API (UserTransformer), dans `data`. */
export interface User {
  id: number
  fullName: string
  email: string
  role: 'user' | 'admin'
  locale: Locale
  onboardingCompletedAt: string | null
  createdAt: string
  emailVerified: boolean
  hasPassword: boolean
  googleLinked: boolean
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
