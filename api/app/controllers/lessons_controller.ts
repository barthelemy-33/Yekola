import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import { shuffle } from '#services/shuffle'
import { lessonAccessError, loadLessonForUser } from '#services/lesson_access'
import { checkAnswers, gradeQuiz, type GradableQuestion } from '#services/quiz_grader'
import { lessonProgressOf, recordQuizAttempt, touchEnrollment } from '#services/lesson_progress'
import { quizSubmissionValidator } from '#validators/quiz'
import { recordQuestionStats } from '#services/quiz_question_stats'
import type Lesson from '#models/lesson'
import { loadCourseProgress, unlockedLesson } from '#services/course_progress'

function gradableQuestions(lesson: Lesson) {
  const questions: GradableQuestion[] = []
  for (const question of lesson.questions) {
    const options = []
    for (const option of question.options) {
      options.push({ id: option.id, isCorrect: option.isCorrect })
    }
    questions.push({ id: question.id, explanation: question.explanation, options })
  }
  return questions
}

export default class LessonsController {
  /**
   * Contenu d'une leçon (lecture seule) : étapes, puis questions du QCM
   * avec leurs réponses possibles, SANS bonne réponse ni explication
   * (révélées après la correction), et la progression de l'élève.
   * L'ordre des réponses est mélangé à chaque affichage : l'élève répond
   * avec l'identifiant de la réponse, jamais avec sa position.
   *
   * 401 : visiteur (middleware auth) ; 404 / 403 : voir loadLessonForUser.
   */
  async show({ auth, params, response, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const access = await loadLessonForUser(user, params.id)
    if (access.status !== 'ok') {
      return lessonAccessError(response, i18n, access)
    }
    const lesson = access.lesson
    const course = lesson.level.course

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
        progress: await lessonProgressOf(user.id, lesson.id),
      },
    }
  }

  /**
   * Correction du QCM, côté serveur. Tentatives illimitées.
   * Renvoie aussi l'étape suivante (`next`) et, à la première réussite
   * seulement, la leçon débloquée (`unlocked`).
   * 200 dans tous les cas où la correction a eu lieu (réussite ou échec).
   * 422 si les réponses ne correspondent pas exactement aux questions.
   */
  async submitQuiz({ auth, params, request, response, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const access = await loadLessonForUser(user, params.id)
    if (access.status !== 'ok') {
      return lessonAccessError(response, i18n, access)
    }
    const lesson = access.lesson

    const { answers } = await request.validateUsing(quizSubmissionValidator)
    const questions = gradableQuestions(lesson)
    const answerErrors = checkAnswers(questions, answers)
    if (answerErrors.length > 0) {
      const errors = []
      for (const error of answerErrors) {
        errors.push({
          field: error.field,
          rule: error.rule,
          message: i18n.t(`errors.${error.rule}`),
        })
      }
      return response.unprocessableEntity({ errors })
    }

    const grade = gradeQuiz(questions, answers, lesson.quizPassScore)

    const progress = await db.transaction(async (trx) => {
      const recorded = await recordQuizAttempt(trx, user.id, lesson.id, grade.score, grade.passed)
      await recordQuestionStats(trx, grade.results)
      await touchEnrollment(trx, access.enrollment.id)
      return recorded
    })

    // Étape suivante, et leçon débloquée (seulement à la première réussite)
    const after = await loadCourseProgress(user.id, lesson.level.course.id)
    const unlocked = unlockedLesson(access.progress, after)

    return {
      data: {
        ...grade,
        progress,
        next: after.next,
        courseCompleted: after.courseCompleted,
        unlocked,
      },
    }
  }
}
