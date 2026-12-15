import type { HttpContext } from '@adonisjs/core/http'
import { shuffle } from '#services/shuffle'
import { lessonAccessError, loadLessonForUser } from '#services/lesson_access'
import { lessonProgressOf, markLessonOpened } from '#services/lesson_progress'
import { quizAnswerValidator } from '#validators/quiz'
import { answerQuestion, startAttempt } from '#services/quiz_attempts'

export default class LessonsController {
  /**
   * Contenu d'une leçon : étapes, puis questions du QCM avec leurs réponses
   * possibles, SANS bonne réponse ni explication (données question par
   * question, après la réponse de l'élève), et la progression de l'élève.
   * Marque la leçon comme « déjà ouverte ».
   * L'ordre des réponses est mélangé à chaque affichage : l'élève répond
   * avec l'identifiant de la réponse, jamais avec sa position.
   *
   * 401 : visiteur (middleware auth) ; 404 / 403 : voir loadLessonForUser.
   *
   * Préchargement (en-tête X-Yekola-Prefetch, la prochaine leçon gardée pour
   * le hors ligne) : la leçon n'est PAS marquée « déjà ouverte », et un
   * invité ne reçoit rien (204), pour ne pas consommer ses 2 leçons d'essai.
   */
  async show({ auth, params, request, response, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const prefetch = request.header('x-yekola-prefetch') === '1'
    if (prefetch && user.isGuest) {
      return response.noContent()
    }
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

    // « Déjà ouverte » pour le chemin du cours (pas pour un préchargement).
    if (!prefetch) {
      await markLessonOpened(user.id, lesson.id)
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
   * Démarre un essai du QCM (l'essai laissé à moitié ne compte plus).
   * 201 avec le nombre de questions.
   */
  async startQuiz({ auth, params, response, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const access = await loadLessonForUser(user, params.id)
    if (access.status !== 'ok') {
      return lessonAccessError(response, i18n, access)
    }
    const data = await startAttempt(user.id, access.lesson)
    return response.created({ data })
  }

  /**
   * Réponse à UNE question, corrigée par le serveur : juste ou faux, bonne
   * réponse et explication. Seule la première réponse à chaque question
   * compte ; la dernière première réponse termine le QCM (`result`).
   * Une réponse renvoyée à l'identique reçoit le même résultat (200).
   * 422 si la question n'est pas dans la leçon, ou la réponse pas dans la question.
   */
  async answerQuiz({ auth, params, request, response, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const access = await loadLessonForUser(user, params.id)
    if (access.status !== 'ok') {
      return lessonAccessError(response, i18n, access)
    }
    const { questionId, optionId } = await request.validateUsing(quizAnswerValidator)
    const outcome = await answerQuestion({
      userId: user.id,
      isGuest: user.isGuest,
      lesson: access.lesson,
      enrollmentId: access.enrollment.id,
      before: access.progress,
      questionId,
      optionId,
    })
    if (outcome.status === 'invalid') {
      let field = 'optionId'
      if (outcome.rule === 'quiz.unknownQuestion') {
        field = 'questionId'
      }
      return response.unprocessableEntity({
        errors: [{ field, rule: outcome.rule, message: i18n.t(`errors.${outcome.rule}`) }],
      })
    }
    return { data: outcome.answer }
  }
}
