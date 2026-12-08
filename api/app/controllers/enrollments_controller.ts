import { DateTime } from 'luxon'
import { apiError } from '#services/i18n'
import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import Course from '#models/course'
import Enrollment from '#models/enrollment'

export default class EnrollmentsController {
  /**
   * « Je commence ce cours » : réservé aux utilisateurs connectés
   * (un visiteur reçoit 401 et le front l'envoie vers l'inscription).
   * 201 à la première inscription, 200 si déjà inscrit (jamais de doublon).
   */
  async store({ auth, params, response, i18n }: HttpContext) {
    const user = auth.getUserOrFail()

    const course = await Course.query()
      .where('language', user.locale)
      .where('slug', params.slug)
      .where('is_published', true)
      .first()
    if (!course) {
      return response.notFound(apiError(i18n, 'E_NOT_FOUND', 'E_NOT_FOUND_COURSE'))
    }

    /**
     * ON CONFLICT DO NOTHING : deux clics simultanés ne peuvent pas créer
     * deux inscriptions, c'est la contrainte unique qui tranche.
     */
    const now = DateTime.now().toJSDate()
    const inserted = await db
      .table('enrollments')
      .insert({ user_id: user.id, course_id: course.id, started_at: now, last_activity_at: now })
      .onConflict(['user_id', 'course_id'])
      .ignore()
      .returning('id')

    const enrollment = await Enrollment.query()
      .where('user_id', user.id)
      .where('course_id', course.id)
      .firstOrFail()

    if (inserted.length > 0) {
      response.status(201)
    }
    return {
      data: {
        course: course.slug,
        enrolled: true,
        startedAt: enrollment.startedAt.toISO(),
      },
    }
  }
}
