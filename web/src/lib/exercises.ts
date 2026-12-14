import { api } from './api.ts'
import type { Data, Difficulty, NextStep, Rewards } from './types.ts'

/*
 * Exercice de fin de niveau (F5). Le serveur est le seul arbitre : la page
 * ne reçoit que les libellés des vérifications, jamais leurs paramètres ni
 * la solution. L'aperçu ne compte jamais pour la note.
 */

export type ExerciseLanguage = 'html' | 'css' | 'js'
export type ValidationMethod = 'termine' | 'saute_par_test'

export interface ExerciseProgress {
  attempts: number
  bestScore: number | null
  completedAt: string | null
  lastCode: string | null
}

/** GET /api/exercises/:id */
export interface Exercise {
  id: number
  title: string
  instructions: string
  language: ExerciseLanguage
  starterCode: string
  /** HTML d'aperçu (exercices CSS). */
  previewHtml: string | null
  passScore: number
  checklist: { label: string }[]
  course: { slug: string; title: string }
  level: {
    difficulty: Difficulty
    title: string
    validated: boolean
    validationMethod: ValidationMethod | null
  }
  progress: ExerciseProgress | null
}

/** Erreur du code de l'élève (JS) ou du bac à sable (trop long, trop gros). */
export interface ExerciseError {
  type: string
  message: string
}

/** POST /api/exercises/:id/submit */
export interface ExerciseResult {
  passed: boolean
  score: number
  passScore: number
  passedCount: number
  total: number
  /** `hint` seulement pour une vérification ratée (et si le contenu en a un). */
  results: { label: string; passed: boolean; hint?: string }[]
  error: ExerciseError | null
  progress: { attempts: number; bestScore: number | null; completedAt: string | null }
  level: { validated: boolean; validationMethod: ValidationMethod | null }
  next: NextStep | null
  courseCompleted: boolean
  levelUnlocked: { difficulty: Difficulty; title: string } | null
  rewards: Rewards | null
}

export async function fetchExercise(id: number): Promise<Exercise> {
  const response = await api.get<Data<Exercise>>(`/exercises/${id}`)
  return response.data
}

export async function submitExercise(id: number, code: string): Promise<ExerciseResult> {
  const response = await api.post<Data<ExerciseResult>>(`/exercises/${id}/submit`, { code })
  return response.data
}

/**
 * Réussite qui vient de faire sauter le niveau par test : le niveau n'était
 * pas validé à l'ouverture, il l'est maintenant « sauté par test ».
 */
export function skippedByTest(exercise: Exercise, result: ExerciseResult): boolean {
  return (
    result.passed && !exercise.level.validated && result.level.validationMethod === 'saute_par_test'
  )
}

/* ---------- Brouillon (localStorage) ---------- */

const DRAFT_PREFIX = 'yekola.exercise.draft'

function draftKey(userId: number, exerciseId: number) {
  return `${DRAFT_PREFIX}.${userId}.${exerciseId}`
}

export function readDraft(userId: number, exerciseId: number): string | null {
  try {
    return window.localStorage.getItem(draftKey(userId, exerciseId))
  } catch {
    return null
  }
}

export function saveDraft(userId: number, exerciseId: number, code: string) {
  try {
    window.localStorage.setItem(draftKey(userId, exerciseId), code)
  } catch {
    // Stockage plein ou interdit : le brouillon n'est simplement pas gardé.
  }
}

export function clearDraft(userId: number, exerciseId: number) {
  try {
    window.localStorage.removeItem(draftKey(userId, exerciseId))
  } catch {
    // Rien à faire
  }
}

/** Efface tous les brouillons d'un élève sur cet appareil (compte supprimé). */
export function clearAllDrafts(userId: number) {
  const prefix = `${DRAFT_PREFIX}.${userId}.`
  try {
    const keys: string[] = []
    for (let index = 0; index < window.localStorage.length; index++) {
      const key = window.localStorage.key(index)
      if (key && key.startsWith(prefix)) {
        keys.push(key)
      }
    }
    for (const key of keys) {
      window.localStorage.removeItem(key)
    }
  } catch {
    // Stockage interdit : rien à effacer
  }
}

/** Code à l'ouverture : le brouillon, sinon le dernier code envoyé, sinon le code de départ. */
export function initialCode(userId: number, exercise: Exercise): string {
  const draft = readDraft(userId, exercise.id)
  if (draft !== null) {
    return draft
  }
  if (exercise.progress && exercise.progress.lastCode !== null) {
    return exercise.progress.lastCode
  }
  return exercise.starterCode
}
