import type { HttpContext } from '@adonisjs/core/http'
import Lesson from '#models/lesson'
import Enrollment from '#models/enrollment'
import { shuffle } from '#services/shuffle'

export default class LessonsController {
  /**
   * Contenu d'une leçon (lecture seule) : étapes, puis questions du QCM
   * avec leurs réponses possibles, SANS bonne réponse ni explication
   * (révélées après la correction).
   * L'ordre des réponses est mélangé à chaque affichage : l'élève répond
   * avec l'identifiant de la réponse, jamais avec sa position.
   *
   * 401 : visiteur (middleware auth)
   * 404 : leçon inconnue, ou chaîne cours → niveau → leçon non publiée,
   *       ou cours dans l'autre langue
   * 403 E_NOT_ENROLLED : connecté mais pas inscrit au cours
   */
  async show({ auth, params, response }: HttpContext) {
    const user = auth.getUserOrFail()

    const lesson = await Lesson.query()
      .where('id', params.id)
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
      return response.notFound({ errors: [{ message: 'Lesson not found', code: 'E_NOT_FOUND' }] })
    }

    const course = lesson.level.course
    const enrollment = await Enrollment.query()
      .where('user_id', user.id)
      .where('course_id', course.id)
      .first()
    if (!enrollment) {
      return response.forbidden({
        errors: [{ message: 'Enroll in the course first', code: 'E_NOT_ENROLLED' }],
      })
    }

    // Étape 6 (service de progression) : refuser ici une leçon verrouillée
    // avec 403 E_LOCKED. Règles détaillées dans ROADMAP.md.

    const steps = []
    for (const step of lesson.steps) {
      steps.push({
        position: step.position,
        type: step.type,
        content: step.content,
        code: step.code,
        codeLanguage: step.codeLanguage,
      })
    }

    const quiz = []
    for (const question of lesson.questions) {
      const options = []
      for (const option of shuffle(question.options)) {
        options.push({ id: option.id, label: option.label })
      }
      quiz.push({
        id: question.id,
        question: question.question,
        position: question.position,
        options,
      })
    }

    return {
      data: {
        id: lesson.id,
        title: lesson.title,
        kind: lesson.kind,
        position: lesson.position,
        quizPassScore: lesson.quizPassScore,
        course: { slug: course.slug, title: course.title },
        level: { difficulty: lesson.level.difficulty, title: lesson.level.title },
        steps,
        quiz,
      },
    }
  }
}
