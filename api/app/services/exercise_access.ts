import type { HttpContext } from '@adonisjs/core/http'
import LevelExercise from '#models/level_exercise'
import Enrollment from '#models/enrollment'
import type User from '#models/user'
import { levelStates, type LevelState } from '#services/level_progress'

export type ExerciseAccess =
  | { status: 'ok'; exercise: LevelExercise; enrollment: Enrollment; level: LevelState }
  | { status: 'not_found' }
  | { status: 'not_enrolled' }
  | { status: 'locked' }

/**
 * Charge un exercice de fin de niveau pour un utilisateur, dans l'ordre :
 * - 404 : exercice inconnu, chaîne cours → niveau non publiée, ou cours
 *         dans l'autre langue ;
 * - 403 E_NOT_ENROLLED : pas inscrit au cours ;
 * - 403 E_LOCKED : niveau pas encore ouvert (un niveau précédent n'est
 *   pas validé). Le premier niveau non validé est toujours ouvert.
 */
export async function loadExerciseForUser(user: User, exerciseId: number): Promise<ExerciseAccess> {
  const exercise = await LevelExercise.query()
    .where('id', exerciseId)
    .whereHas('level', (level) => {
      level.where('is_published', true).whereHas('course', (course) => {
        course.where('is_published', true).where('language', user.locale)
      })
    })
    .preload('level', (level) => level.preload('course'))
    .first()
  if (!exercise) {
    return { status: 'not_found' }
  }

  const enrollment = await Enrollment.query()
    .where('user_id', user.id)
    .where('course_id', exercise.level.courseId)
    .first()
  if (!enrollment) {
    return { status: 'not_enrolled' }
  }

  const states = await levelStates(user.id, exercise.level.courseId)
  const level = states.get(exercise.levelId)
  if (!level || !level.open) {
    return { status: 'locked' }
  }

  return { status: 'ok', exercise, enrollment, level }
}

export function exerciseAccessError(response: HttpContext['response'], access: ExerciseAccess) {
  if (access.status === 'not_enrolled') {
    return response.forbidden({
      errors: [{ message: 'Enroll in the course first', code: 'E_NOT_ENROLLED' }],
    })
  }
  if (access.status === 'locked') {
    return response.forbidden({
      errors: [{ message: 'Validate the previous level first', code: 'E_LOCKED' }],
    })
  }
  return response.notFound({ errors: [{ message: 'Exercise not found', code: 'E_NOT_FOUND' }] })
}
