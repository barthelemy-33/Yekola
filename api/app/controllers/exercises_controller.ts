import type { HttpContext } from '@adonisjs/core/http'
import UserProgress from '#models/user_progress'
import { exerciseAccessError, loadExerciseForUser } from '#services/exercise_access'

export default class ExercisesController {
  /**
   * Exercice de fin de niveau : consigne, code de départ, HTML d'aperçu
   * (CSS) et LIBELLÉS des vérifications. Jamais la solution ni les
   * paramètres des vérifications : le serveur est le seul arbitre.
   */
  async show({ auth, params, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const access = await loadExerciseForUser(user, params.id)
    if (access.status !== 'ok') {
      return exerciseAccessError(response, access)
    }
    const exercise = access.exercise

    // Liste à cocher montrée à l'élève : uniquement les libellés
    const checklist = []
    for (const check of exercise.checks) {
      checklist.push({ label: check.label })
    }

    const progress = await UserProgress.query()
      .where('user_id', user.id)
      .where('level_exercise_id', exercise.id)
      .first()
    let progressView = null
    if (progress) {
      let completedAt: string | null = null
      if (progress.completedAt) {
        completedAt = progress.completedAt.toISO()
      }
      progressView = {
        attempts: progress.attempts,
        bestScore: progress.bestScore,
        completedAt,
        lastCode: progress.lastCode,
      }
    }

    return {
      data: {
        id: exercise.id,
        title: exercise.title,
        instructions: exercise.instructions,
        language: exercise.language,
        starterCode: exercise.starterCode,
        previewHtml: exercise.previewHtml,
        passScore: exercise.passScore,
        checklist,
        course: { slug: exercise.level.course.slug, title: exercise.level.course.title },
        level: {
          difficulty: exercise.level.difficulty,
          title: exercise.level.title,
          validated: access.level.validated,
          validationMethod: access.level.validationMethod,
        },
        progress: progressView,
      },
    }
  }
}
