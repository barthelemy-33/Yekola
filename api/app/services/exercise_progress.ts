import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type { ValidationMethod } from '#types/content'

function toIso(value: Date | null) {
  if (value === null) {
    return null
  }
  return value.toISOString()
}

/**
 * Enregistre une soumission d'exercice, en une requête atomique :
 * attempts + 1, meilleur score, dernier code, completed_at à la première
 * réussite puis conservé.
 */
export async function recordExerciseAttempt(
  trx: TransactionClientContract,
  userId: number,
  exerciseId: number,
  score: number,
  passed: boolean,
  code: string
) {
  const result = await trx.rawQuery(
    `insert into user_progress
       (user_id, level_exercise_id, best_score, attempts, last_code, completed_at, created_at, updated_at)
     values (?, ?, ?, 1, ?, case when ?::boolean then now() else null end, now(), now())
     on conflict (user_id, level_exercise_id) do update set
       attempts = user_progress.attempts + 1,
       best_score = greatest(user_progress.best_score, excluded.best_score),
       last_code = excluded.last_code,
       completed_at = coalesce(user_progress.completed_at, excluded.completed_at),
       updated_at = now()
     returning attempts, best_score, completed_at`,
    [userId, exerciseId, score, code, passed]
  )
  const row = result.rows[0]
  return { attempts: row.attempts, bestScore: row.best_score, completedAt: toIso(row.completed_at) }
}

/**
 * Valide le niveau à la première réussite de son exercice :
 * - « termine » si toutes les leçons PUBLIÉES du niveau sont réussies ;
 * - sinon « saute_par_test ».
 * La ligne n'est jamais modifiée ensuite (ON CONFLICT DO NOTHING) :
 * refaire l'exercice pour s'entraîner ne change pas validation_method.
 */
export async function validateLevel(
  trx: TransactionClientContract,
  userId: number,
  levelId: number
) {
  const lessons = await trx.rawQuery(
    `select
       count(*)::int as total,
       count(user_progress.completed_at)::int as completed
     from lessons
     left join user_progress
       on user_progress.lesson_id = lessons.id and user_progress.user_id = ?
     where lessons.level_id = ? and lessons.is_published = true`,
    [userId, levelId]
  )
  let method: ValidationMethod = 'saute_par_test'
  if (lessons.rows[0].completed === lessons.rows[0].total) {
    method = 'termine'
  }

  await trx.rawQuery(
    `insert into user_progress (user_id, level_id, validation_method, attempts, completed_at, created_at, updated_at)
     values (?, ?, ?, 0, now(), now(), now())
     on conflict (user_id, level_id) do nothing`,
    [userId, levelId, method]
  )
}

export async function levelValidationOf(
  trx: TransactionClientContract,
  userId: number,
  levelId: number
) {
  const result = await trx.rawQuery(
    `select validation_method from user_progress
     where user_id = ? and level_id = ? and completed_at is not null`,
    [userId, levelId]
  )
  if (result.rows.length === 0) {
    return { validated: false, validationMethod: null }
  }
  return { validated: true, validationMethod: result.rows[0].validation_method as ValidationMethod }
}
