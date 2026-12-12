import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type Lesson from '#models/lesson'
import { correctOptionOf, gradeQuiz, type GradableQuestion } from '#services/quiz_grader'
import { recordQuizAttempt, touchEnrollment } from '#services/lesson_progress'
import { recordQuestionStats } from '#services/quiz_question_stats'
import { loadCourseProgress, unlockedLesson, type CourseProgress } from '#services/course_progress'
import { rewardLessonPass, type Rewards } from '#services/rewards'

/*
|--------------------------------------------------------------------------
| QCM corrigé question par question (F4)
|--------------------------------------------------------------------------
|
| - L'élève démarre un essai, puis répond aux questions une par une : le
|   serveur dit juste ou faux, donne la bonne réponse et l'explication.
| - Seule la PREMIÈRE réponse à chaque question compte. Les stats par
|   question ne comptent qu'elle, dans la même transaction que son
|   enregistrement (atomique).
| - Quand toutes les questions ont leur première réponse, le serveur calcule
|   le score (80 %), valide la leçon et renvoie le résultat.
| - Les questions ratées reprises ensuite sont corrigées, sans compter.
| - Une réponse déjà reçue, renvoyée telle quelle (réponse perdue par le
|   réseau), reçoit exactement le même résultat que la première fois.
|
*/

export type QuizResult = {
  passed: boolean
  score: number
  passScore: number
  correctCount: number
  total: number
  results: {
    questionId: number
    correct: boolean
    explanation: string | null
    correctOptionId: number
  }[]
  progress: { attempts: number; bestScore: number | null; completedAt: string | null }
  next: CourseProgress['next']
  courseCompleted: boolean
  unlocked: { id: number; title: string } | null
  /** XP et série gagnés (null : QCM raté, ou invité qui n'a pas de compte). */
  rewards: Rewards | null
}

export type AnswerResult = {
  questionId: number
  correct: boolean
  correctOptionId: number
  explanation: string | null
  /** Vrai si cette réponse compte (première réponse à la question dans l'essai). */
  counted: boolean
  /** Questions qui attendent encore leur première réponse. */
  remaining: number
  /** Résultat du QCM, avec la réponse qui le termine (sinon null). */
  result: QuizResult | null
}

export type AnswerOutcome =
  | { status: 'ok'; answer: AnswerResult }
  | { status: 'invalid'; rule: 'quiz.unknownQuestion' | 'quiz.unknownOption' }

type AttemptRow = { id: number; finished_at: Date | null; result: QuizResult | null }
type AnswerRow = { option_id: number; answer_order: number }

export function gradableQuestions(lesson: Lesson): GradableQuestion[] {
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

/**
 * Démarre un essai : l'essai en cours (laissé à moitié) est abandonné, ses
 * réponses ne comptent plus. Renvoie le nombre de questions.
 */
export async function startAttempt(userId: number, lesson: Lesson) {
  await db.transaction(async (trx) => {
    await trx
      .from('quiz_attempts')
      .where({ user_id: userId, lesson_id: lesson.id })
      .whereNull('finished_at')
      .delete()
    await trx
      .table('quiz_attempts')
      .insert({ user_id: userId, lesson_id: lesson.id, started_at: new Date() })
  })
  return { total: lesson.questions.length }
}

/** Essai en cours, verrouillé jusqu'à la fin de la transaction (créé s'il n'existe pas). */
async function lockOpenAttempt(
  trx: TransactionClientContract,
  userId: number,
  lessonId: number
): Promise<AttemptRow> {
  // Deux premières réponses simultanées sans essai : un seul essai est créé.
  await trx.rawQuery(
    `insert into quiz_attempts (user_id, lesson_id, started_at)
     values (?, ?, now())
     on conflict (user_id, lesson_id) where finished_at is null do nothing`,
    [userId, lessonId]
  )
  const result = await trx.rawQuery(
    `select id, finished_at, result from quiz_attempts
     where user_id = ? and lesson_id = ? and finished_at is null
     for update`,
    [userId, lessonId]
  )
  return result.rows[0]
}

/** Dernier essai terminé, verrouillé (null s'il n'y en a pas). */
async function lockLastFinishedAttempt(
  trx: TransactionClientContract,
  userId: number,
  lessonId: number
): Promise<AttemptRow | null> {
  const result = await trx.rawQuery(
    `select id, finished_at, result from quiz_attempts
     where user_id = ? and lesson_id = ? and finished_at is not null
     order by finished_at desc, id desc
     limit 1
     for update`,
    [userId, lessonId]
  )
  return result.rows[0] ?? null
}

async function storedAnswer(
  trx: TransactionClientContract,
  attemptId: number,
  questionId: number
): Promise<AnswerRow | null> {
  const row = await trx
    .from('quiz_attempt_answers')
    .where({ attempt_id: attemptId, question_id: questionId })
    .select('option_id', 'answer_order')
    .first()
  return row ?? null
}

/**
 * Réponse à une question du QCM d'une leçon (accès déjà vérifié :
 * inscrit, leçon ouverte). `before` : progression avant cette réponse.
 */
export async function answerQuestion(input: {
  userId: number
  /** Un invité ne gagne ni XP ni série. */
  isGuest: boolean
  lesson: Lesson
  enrollmentId: number
  before: CourseProgress
  questionId: number
  optionId: number
}): Promise<AnswerOutcome> {
  const questions = gradableQuestions(input.lesson)
  const question = questions.find((item) => item.id === input.questionId)
  if (!question) {
    return { status: 'invalid', rule: 'quiz.unknownQuestion' }
  }
  if (!question.options.some((option) => option.id === input.optionId)) {
    return { status: 'invalid', rule: 'quiz.unknownOption' }
  }

  const correctOptionId = correctOptionOf(question)
  const total = questions.length
  const base = {
    questionId: question.id,
    correct: input.optionId === correctOptionId,
    correctOptionId,
    explanation: question.explanation,
  }

  const answer = await db.transaction(async (trx): Promise<AnswerResult> => {
    // Essai terminé : la même réponse renvoyée reçoit le même résultat ;
    // une autre réponse est une reprise (corrigée, sans compter).
    const finished = await lockLastFinishedAttempt(trx, input.userId, input.lesson.id)
    if (finished) {
      const replay = await storedAnswer(trx, finished.id, question.id)
      const open = await trx
        .from('quiz_attempts')
        .where({ user_id: input.userId, lesson_id: input.lesson.id })
        .whereNull('finished_at')
        .first()
      if (!open) {
        if (replay && replay.option_id === input.optionId) {
          let result: QuizResult | null = null
          if (replay.answer_order === total) {
            result = finished.result
          }
          return { ...base, counted: true, remaining: total - replay.answer_order, result }
        }
        return { ...base, counted: false, remaining: 0, result: null }
      }
    }

    const attempt = await lockOpenAttempt(trx, input.userId, input.lesson.id)
    const existing = await storedAnswer(trx, attempt.id, question.id)
    if (existing) {
      if (existing.option_id === input.optionId) {
        // Réponse renvoyée (perdue par le réseau) : même résultat qu'à la première fois.
        return { ...base, counted: true, remaining: total - existing.answer_order, result: null }
      }
      return {
        ...base,
        counted: false,
        remaining: total - (await countAnswers(trx, attempt.id)),
        result: null,
      }
    }

    const order = (await countAnswers(trx, attempt.id)) + 1
    await trx.table('quiz_attempt_answers').insert({
      attempt_id: attempt.id,
      question_id: question.id,
      option_id: input.optionId,
      correct: base.correct,
      answer_order: order,
      created_at: new Date(),
    })
    // Stats par question : la première réponse seulement, dans la même transaction.
    await recordQuestionStats(trx, [{ questionId: question.id, correct: base.correct }])
    await touchEnrollment(trx, input.enrollmentId)

    let result: QuizResult | null = null
    if (order === total) {
      result = await finishAttempt(trx, input, questions, attempt.id)
    }
    return { ...base, counted: true, remaining: total - order, result }
  })

  return { status: 'ok', answer }
}

async function countAnswers(trx: TransactionClientContract, attemptId: number) {
  const rows = await trx
    .from('quiz_attempt_answers')
    .where('attempt_id', attemptId)
    .count('* as total')
  return Number(rows[0].total)
}

/**
 * Fin de l'essai : score sur les premières réponses, validation de la leçon,
 * XP et série (élève seulement), étape suivante. Le résultat est gardé avec l'essai, pour une réponse renvoyée.
 */
async function finishAttempt(
  trx: TransactionClientContract,
  input: { userId: number; isGuest: boolean; lesson: Lesson; before: CourseProgress },
  questions: GradableQuestion[],
  attemptId: number
): Promise<QuizResult> {
  const rows = await trx
    .from('quiz_attempt_answers')
    .where('attempt_id', attemptId)
    .select('question_id', 'option_id')
  const answers = []
  for (const row of rows) {
    answers.push({ questionId: row.question_id, optionId: row.option_id })
  }
  const grade = gradeQuiz(questions, answers, input.lesson.quizPassScore)
  const progress = await recordQuizAttempt(
    trx,
    input.userId,
    input.lesson.id,
    grade.score,
    grade.passed
  )
  const after = await loadCourseProgress(input.userId, input.lesson.level.course.id, trx)
  let rewards: Rewards | null = null
  if (grade.passed && !input.isGuest) {
    rewards = await rewardLessonPass(trx, input.userId, input.lesson.id, grade.score)
  }
  const result: QuizResult = {
    ...grade,
    progress,
    next: after.next,
    courseCompleted: after.courseCompleted,
    unlocked: unlockedLesson(input.before, after),
    rewards,
  }
  await trx
    .from('quiz_attempts')
    .where('id', attemptId)
    .update({ finished_at: new Date(), result: JSON.stringify(result) })
  return result
}
