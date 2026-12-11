import type { HttpContext } from '@adonisjs/core/http'
import { apiError } from '#services/i18n'
import {
  catalogueLanguage,
  coursePlan,
  courseSummary,
  enrollmentsByCourse,
  findPublishedCourse,
  openedLessonIds,
  publishedCourses,
} from '#services/catalogue'
import { loadCourseProgress } from '#services/course_progress'

/**
 * Catalogue : visible sans compte. Chacun ne voit que les cours de sa langue.
 */
export default class CoursesController {
  /**
   * Liste des cours publiés de la langue.
   */
  async index(ctx: HttpContext) {
    const language = await catalogueLanguage(ctx)
    const courses = await publishedCourses(language)

    const ids: number[] = []
    for (const course of courses) {
      ids.push(course.id)
    }
    const enrollments = await enrollmentsByCourse(ctx.auth.user?.id, ids)

    const data = []
    for (const course of courses) {
      let percent: number | null = null
      if (ctx.auth.user && enrollments.has(course.id)) {
        const progress = await loadCourseProgress(ctx.auth.user.id, course.id)
        percent = progress.percent
      }
      data.push(courseSummary(course, enrollments.has(course.id), percent))
    }
    return { data }
  }

  /**
   * Plan d'un cours (sans contenu de leçon). 404 si le cours est inconnu,
   * non publié ou dans l'autre langue.
   */
  async show(ctx: HttpContext) {
    const language = await catalogueLanguage(ctx)
    const course = await findPublishedCourse(language, ctx.params.slug)
    if (!course) {
      return ctx.response.notFound(apiError(ctx.i18n, 'E_NOT_FOUND', 'E_NOT_FOUND_COURSE'))
    }

    const enrollments = await enrollmentsByCourse(ctx.auth.user?.id, [course.id])
    const enrollment = enrollments.get(course.id)

    // Inscrit : sa progression. Sinon : aperçu, état d'un nouvel élève.
    let userId: number | null = null
    let opened = new Set<number>()
    if (ctx.auth.user && enrollment) {
      userId = ctx.auth.user.id
      opened = await openedLessonIds(userId, course)
    }
    const progress = await loadCourseProgress(userId, course.id)

    return { data: coursePlan(course, enrollment, progress, opened) }
  }
}
