import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import UserProgress from '#models/user_progress'
import { gradeExercise } from '#services/exercise_grader'
import {
  levelValidationOf,
  recordExerciseAttempt,
  validateLevel,
} from '#services/exercise_progress'
import { touchEnrollment } from '#services/lesson_progress'
import { rewardExercisePass, type Rewards } from '#services/rewards'
import { exerciseSubmissionValidator } from '#validators/exercise'
import { loadCourseProgress, unlockedLevel } from '#services/course_progress'
import { exerciseAccessError, loadExerciseForUser } from '#services/exercise_access'

export default class ExercisesController {
  /**
   * Exercice de fin de niveau : consigne, code de départ, HTML d'aperçu
   * (CSS) et LIBELLÉS des vérifications. Jamais la solution ni les
   * paramètres des vérifications : le serveur est le seul arbitre.
   */
  async show({ auth, params, response, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const access = await loadExerciseForUser(user, params.id)
    if (access.status !== 'ok') {
      return exerciseAccessError(response, i18n, access)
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

  /**
   * Soumission du code de l'élève. Le serveur est le seul arbitre.
   * 200 dès que la vérification a eu lieu (réussite ou échec).
   * Réponse : libellés, réussi ou non, indice des vérifications ratées,
   * erreur du code de l'élève (JS) ; jamais la solution ni les paramètres.
   * Réussite : XP et série dans `rewards` (null après un échec).
   */
  async submit({ auth, params, request, response, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const access = await loadExerciseForUser(user, params.id)
    if (access.status !== 'ok') {
      return exerciseAccessError(response, i18n, access)
    }
    const exercise = access.exercise
    const { code } = await request.validateUsing(exerciseSubmissionValidator)

    const grade = await gradeExercise(exercise, code)
    // Les erreurs du bac à sable sont traduites ; celles du code de l'élève
    // (SyntaxError, ReferenceError…) restent telles que le moteur les donne.
    if (grade.error && grade.error.type === 'timeout') {
      grade.error = { ...grade.error, message: i18n.t('errors.E_SANDBOX_TIMEOUT') }
    }
    if (grade.error && grade.error.type === 'limit') {
      grade.error = { ...grade.error, message: i18n.t('errors.E_SANDBOX_LIMIT') }
    }

    const saved = await db.transaction(async (trx) => {
      const progress = await recordExerciseAttempt(
        trx,
        user.id,
        exercise.id,
        grade.score,
        grade.passed,
        code
      )
      if (grade.passed) {
        await validateLevel(trx, user.id, exercise.levelId)
      }
      await touchEnrollment(trx, access.enrollment.id)
      const level = await levelValidationOf(trx, user.id, exercise.levelId)
      // XP et série : seulement pour une réussite (un invité n'arrive pas ici)
      let rewards: Rewards | null = null
      if (grade.passed) {
        const skippedLevel = level.validationMethod === 'saute_par_test'
        rewards = await rewardExercisePass(trx, user.id, exercise.id, skippedLevel)
      }
      return { progress, level, rewards }
    })

    // Étape suivante, et niveau débloqué (seulement à la première validation)
    const after = await loadCourseProgress(user.id, exercise.level.courseId)
    const levelUnlocked = unlockedLevel(access.progress, after)

    return {
      data: {
        ...grade,
        progress: saved.progress,
        level: saved.level,
        next: after.next,
        courseCompleted: after.courseCompleted,
        levelUnlocked,
        rewards: saved.rewards,
      },
    }
  }
}
