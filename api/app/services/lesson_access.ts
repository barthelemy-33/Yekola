import type { HttpContext } from '@adonisjs/core/http'
import type { I18n } from '@adonisjs/i18n'
import { apiError } from '#services/i18n'
import Lesson from '#models/lesson'
import Enrollment from '#models/enrollment'
import type User from '#models/user'
import { lessonStatusIn, loadCourseProgress, type CourseProgress } from '#services/course_progress'
import { claimGuestLesson } from '#services/guests'

export type LessonAccess =
  | { status: 'ok'; lesson: Lesson; enrollment: Enrollment; progress: CourseProgress }
  | { status: 'not_found' }
  | { status: 'not_enrolled' }
  | { status: 'locked' }
  | { status: 'guest_limit' }

/**
 * Charge une leçon pour un utilisateur, avec les contrôles d'accès communs
 * à la lecture et à la correction du QCM :
 * - 404 : leçon inconnue, chaîne cours → niveau → leçon non publiée,
 *         ou cours dans l'autre langue ;
 * - 403 E_NOT_ENROLLED : pas inscrit au cours ;
 * - 403 E_LOCKED : leçon verrouillée (service de progression), pour la
 *   lecture ET la correction du QCM. Une leçon déjà réussie reste accessible.
 * - 403 E_ACCOUNT_REQUIRED : invité qui a déjà ouvert ses 2 leçons d'essai
 *   (tous cours confondus) et en demande une autre. Une leçon qu'il a déjà
 *   ouverte lui reste accessible.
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

  const progress = await loadCourseProgress(user.id, lesson.level.course.id)
  const lessonStatus = lessonStatusIn(progress, lesson.id)
  if (lessonStatus === null) {
    return { status: 'not_found' }
  }
  if (lessonStatus === 'locked') {
    return { status: 'locked' }
  }
  if (user.isGuest && !(await claimGuestLesson(user.id, lesson.id))) {
    return { status: 'guest_limit' }
  }

  return { status: 'ok', lesson, enrollment, progress }
}

/**
 * Réponse d'erreur correspondant à un refus d'accès.
 */
export function lessonAccessError(
  response: HttpContext['response'],
  i18n: I18n,
  access: LessonAccess
) {
  if (access.status === 'not_enrolled') {
    return response.forbidden(apiError(i18n, 'E_NOT_ENROLLED', 'E_NOT_ENROLLED'))
  }
  if (access.status === 'locked') {
    return response.forbidden(apiError(i18n, 'E_LOCKED', 'E_LOCKED_LESSON'))
  }
  if (access.status === 'guest_limit') {
    return response.forbidden(apiError(i18n, 'E_ACCOUNT_REQUIRED', 'E_GUEST_LESSON_LIMIT'))
  }
  return response.notFound(apiError(i18n, 'E_NOT_FOUND', 'E_NOT_FOUND_LESSON'))
}
