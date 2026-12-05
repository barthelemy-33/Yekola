import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import UserProgress from '#models/user_progress'

export type LessonProgressView = {
  attempts: number
  bestScore: number | null
  completedAt: string | null
}

function toIso(value: Date | null) {
  if (value === null) {
    return null
  }
  return value.toISOString()
}

/**
 * Enregistre une tentative de QCM, en une seule requête atomique :
 * - attempts + 1 ;
 * - best_score = meilleur score obtenu ;
 * - completed_at = date de la PREMIÈRE réussite, conservée ensuite
 *   (une révision ratée ne retire pas la validation).
 */
export async function recordQuizAttempt(
  trx: TransactionClientContract,
  userId: number,
  lessonId: number,
  score: number,
  passed: boolean
): Promise<LessonProgressView> {
  const result = await trx.rawQuery(
    `insert into user_progress
       (user_id, lesson_id, best_score, attempts, completed_at, created_at, updated_at)
     values (?, ?, ?, 1, case when ?::boolean then now() else null end, now(), now())
     on conflict (user_id, lesson_id) do update set
       attempts = user_progress.attempts + 1,
       best_score = greatest(user_progress.best_score, excluded.best_score),
       completed_at = coalesce(user_progress.completed_at, excluded.completed_at),
       updated_at = now()
     returning attempts, best_score, completed_at`,
    [userId, lessonId, score, passed]
  )

  const row = result.rows[0]
  return { attempts: row.attempts, bestScore: row.best_score, completedAt: toIso(row.completed_at) }
}

/**
 * Progression de l'utilisateur sur une leçon, ou null s'il n'a jamais tenté le QCM.
 */
export async function lessonProgressOf(
  userId: number,
  lessonId: number
): Promise<LessonProgressView | null> {
  const progress = await UserProgress.query()
    .where('user_id', userId)
    .where('lesson_id', lessonId)
    .first()
  if (!progress) {
    return null
  }

  let completedAt: string | null = null
  if (progress.completedAt) {
    completedAt = progress.completedAt.toISO()
  }
  return { attempts: progress.attempts, bestScore: progress.bestScore, completedAt }
}

export function touchEnrollment(trx: TransactionClientContract, enrollmentId: number) {
  return db
    .from('enrollments')
    .useTransaction(trx)
    .where('id', enrollmentId)
    .update({ last_activity_at: new Date() })
}
