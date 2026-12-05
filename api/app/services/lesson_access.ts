import type { HttpContext } from '@adonisjs/core/http'
import Lesson from '#models/lesson'
import Enrollment from '#models/enrollment'
import type User from '#models/user'

export type LessonAccess =
  | { status: 'ok'; lesson: Lesson; enrollment: Enrollment }
  | { status: 'not_found' }
  | { status: 'not_enrolled' }

/**
 * Charge une leçon pour un utilisateur, avec les contrôles d'accès communs
 * à la lecture et à la correction du QCM :
 * - 404 : leçon inconnue, chaîne cours → niveau → leçon non publiée,
 *         ou cours dans l'autre langue ;
 * - 403 E_NOT_ENROLLED : pas inscrit au cours.
 * Étape 6 : le contrôle de verrouillage (403 E_LOCKED) s'ajoutera ici,
 * pour s'appliquer à la lecture ET à la correction (voir ROADMAP.md).
 */
export async function loadLessonForUser(user: User, lessonId: number): Promise<LessonAccess> {
  const lesson = await Lesson.query()
    .where('id', lessonId)
    .where('is_published', true)
    .whereHas('level', (level) => {
      level.where('is_published', true).whereHas('course', (course) => {
        course.where('is_published', true).where('language', user.locale)
      })
    })
    .preload('level', (level) => level.preload('course'))
    .preload('steps', (steps) => steps.orderBy('position'))
    .preload('questions', (questions) => {
      questions.orderBy('position').preload('options', (options) => options.orderBy('position'))
    })
    .first()
  if (!lesson) {
    return { status: 'not_found' }
  }

  const enrollment = await Enrollment.query()
    .where('user_id', user.id)
    .where('course_id', lesson.level.course.id)
    .first()
  if (!enrollment) {
    return { status: 'not_enrolled' }
  }

  return { status: 'ok', lesson, enrollment }
}

/**
 * Réponse d'erreur correspondant à un refus d'accès.
 */
export function lessonAccessError(response: HttpContext['response'], access: LessonAccess) {
  if (access.status === 'not_enrolled') {
    return response.forbidden({
      errors: [{ message: 'Enroll in the course first', code: 'E_NOT_ENROLLED' }],
    })
  }
  return response.notFound({ errors: [{ message: 'Lesson not found', code: 'E_NOT_FOUND' }] })
}
