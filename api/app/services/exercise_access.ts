import type { HttpContext } from '@adonisjs/core/http'
import type { I18n } from '@adonisjs/i18n'
import { apiError } from '#services/i18n'
import LevelExercise from '#models/level_exercise'
import Enrollment from '#models/enrollment'
import type User from '#models/user'
import { exerciseLevelIn, loadCourseProgress, type CourseProgress } from '#services/course_progress'
import type { ValidationMethod } from '#types/content'

export type ExerciseAccess =
  | {
      status: 'ok'
      exercise: LevelExercise
      enrollment: Enrollment
      level: { validated: boolean; validationMethod: ValidationMethod | null }
      progress: CourseProgress
    }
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

  const progress = await loadCourseProgress(user.id, exercise.level.courseId)
  const level = exerciseLevelIn(progress, exercise.id)
  if (!level) {
    return { status: 'not_found' }
  }
  if (level.status === 'locked') {
    return { status: 'locked' }
  }

  return {
    status: 'ok',
    exercise,
    enrollment,
    level: { validated: level.status === 'validated', validationMethod: level.validationMethod },
    progress,
  }
}

export function exerciseAccessError(
  response: HttpContext['response'],
  i18n: I18n,
  access: ExerciseAccess
) {
  if (access.status === 'not_enrolled') {
    return response.forbidden(apiError(i18n, 'E_NOT_ENROLLED', 'E_NOT_ENROLLED'))
  }
  if (access.status === 'locked') {
    return response.forbidden(apiError(i18n, 'E_LOCKED', 'E_LOCKED_LEVEL'))
  }
  return response.notFound(apiError(i18n, 'E_NOT_FOUND', 'E_NOT_FOUND_EXERCISE'))
}
