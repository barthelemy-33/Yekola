import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type { LucidRow } from '@adonisjs/lucid/types/model'
import Course from '#models/course'
import Level from '#models/level'
import Lesson from '#models/lesson'
import LessonStep from '#models/lesson_step'
import QuizQuestion from '#models/quiz_question'
import QuizOption from '#models/quiz_option'
import LevelExercise from '#models/level_exercise'
import { ContentValidationError, validateContent } from '#services/content/validate_content'
import { checkSolutions } from '#services/content/check_solutions'
import type {
  CourseContent,
  Difficulty,
  ExerciseContent,
  Language,
  LessonContent,
  LevelContent,
  QuestionContent,
  StepContent,
} from '#types/content'

const LEVEL_POSITIONS: Record<Difficulty, number> = {
  debutant: 1,
  intermediaire: 2,
  difficile: 3,
}

/**
 * Un élément qui passe de publié à dépublié pendant la synchronisation.
 * `learners` : nombre d'élèves distincts qui ont déjà de la progression
 * dessus (pour un niveau ou un cours : sur ses leçons, exercices et niveaux).
 */
export type UnpublishedItem = {
  kind: 'cours' | 'niveau' | 'leçon'
  path: string
  title: string
  learners: number
}

export type SyncReport = {
  created: number
  updated: number
  unpublished: number
  deleted: number
  unpublishedItems: UnpublishedItem[]
}

export type SyncOptions = {
  /** Simulation : tout est calculé dans une transaction annulée à la fin. */
  dryRun?: boolean
}

/**
 * Lancée pour annuler la transaction d'une simulation, en gardant le rapport.
 */
class DryRunRollback extends Error {
  constructor(public report: SyncReport) {
    super('Simulation : transaction annulée')
  }
}

/**
 * Synchronise la base avec un jeu de contenu, pour UNE langue.
 *
 * - Les cours sont retrouvés par slug, les niveaux par difficulté, les leçons
 *   par slug : leurs identifiants ne changent jamais, la progression des
 *   apprenants est donc conservée.
 * - Les étapes, questions et réponses (sans progression attachée) sont
 *   retrouvées par position dans leur leçon.
 * - Un élément identique n'est pas réécrit : relancer la synchronisation
 *   ne change rien.
 * - Un cours, niveau ou leçon absent des fichiers est dépublié
 *   (is_published = false), jamais supprimé.
 * - Le contenu est d'abord validé (validateContent), puis la solution de
 *   chaque exercice doit réussir 100 % de ses vérifications, et son code de
 *   départ doit rester sous le seuil de réussite.
 * - Tout se fait dans une transaction : en cas d'erreur, rien n'est modifié.
 * - Simulation (`dryRun`) : la synchronisation complète tourne, puis la
 *   transaction est annulée. Le rapport dit exactement ce qui aurait changé,
 *   avec la liste des éléments dépubliés et le nombre d'élèves concernés.
 *
 * Utilisée par le seeder et par la commande content:sync.
 */
export default class ContentSync {
  #client: TransactionClientContract
  #report: SyncReport = {
    created: 0,
    updated: 0,
    unpublished: 0,
    deleted: 0,
    unpublishedItems: [],
  }

  constructor(client: TransactionClientContract) {
    this.#client = client
  }

  static async run(language: Language, courses: CourseContent[], options: SyncOptions = {}) {
    validateContent(language, courses)

    // Solution à 100 %, code de départ sous le seuil de réussite
    const solutionErrors = await checkSolutions(language, courses)
    if (solutionErrors.length > 0) {
      throw new ContentValidationError(solutionErrors)
    }

    try {
      return await db.transaction(async (trx) => {
        const sync = new ContentSync(trx)
        await sync.#syncCourses(language, courses)
        if (options.dryRun) {
          // Lancer une erreur annule la transaction : rien n'est écrit
          throw new DryRunRollback(sync.#report)
        }
        return sync.#report
      })
    } catch (error) {
      if (error instanceof DryRunRollback) {
        return error.report
      }
      throw error
    }
  }

  /**
   * Enregistre un modèle seulement s'il est nouveau ou modifié.
   */
  async #save(model: LucidRow) {
    if (!model.$isPersisted) {
      this.#report.created++
    } else if (model.$isDirty) {
      this.#report.updated++
    } else {
      return
    }
    model.useTransaction(this.#client)
    await model.save()
  }

  async #unpublish(model: Course | Level | Lesson, item: Omit<UnpublishedItem, 'learners'>) {
    if (model.isPublished) {
      model.isPublished = false
      this.#report.unpublished++
      this.#report.unpublishedItems.push({ ...item, learners: await this.#countLearners(model) })
    } else if (model.$isDirty) {
      this.#report.updated++
    }
    model.useTransaction(this.#client)
    await model.save()
  }

  /**
   * Nombre d'élèves distincts qui ont de la progression sur l'élément :
   * leçon, exercice ou validation de niveau.
   */
  async #countLearners(model: Course | Level | Lesson) {
    const query = this.#client.from('user_progress').countDistinct('user_progress.user_id as total')
    if (model instanceof Lesson) {
      query.where('user_progress.lesson_id', model.id)
    } else {
      let levelIds: number[] = [model.id]
      if (model instanceof Course) {
        const levels = await this.#client.from('levels').select('id').where('course_id', model.id)
        levelIds = []
        for (const level of levels) {
          levelIds.push(level.id)
        }
      }
      if (levelIds.length === 0) {
        return 0
      }
      query.where((progress) => {
        progress
          .whereIn('user_progress.level_id', levelIds)
          .orWhereIn(
            'user_progress.lesson_id',
            this.#client.from('lessons').select('id').whereIn('level_id', levelIds)
          )
          .orWhereIn(
            'user_progress.level_exercise_id',
            this.#client.from('level_exercises').select('id').whereIn('level_id', levelIds)
          )
      })
    }
    const row = await query.first()
    return Number(row.total)
  }

  async #syncCourses(language: Language, courses: CourseContent[]) {
    const existing = await Course.query({ client: this.#client }).where('language', language)
    const bySlug = new Map<string, Course>()
    for (const course of existing) {
      bySlug.set(course.slug, course)
    }

    const kept = new Set<number>()
    let position = 0
    for (const content of courses) {
      position++
      let course = bySlug.get(content.slug)
      if (!course) {
        course = new Course()
        course.slug = content.slug
        course.language = language
      }
      course.merge({
        category: content.category ?? 'programmation',
        title: content.title,
        description: content.description,
        icon: content.icon ?? null,
        position,
        isPublished: true,
      })
      await this.#save(course)
      kept.add(course.id)

      await this.#syncLevels(course, content.levels)
    }

    for (const course of existing) {
      if (!kept.has(course.id)) {
        await this.#unpublish(course, {
          kind: 'cours',
          path: `${language}/${course.slug}`,
          title: course.title,
        })
      }
    }
  }

  async #syncLevels(course: Course, levels: LevelContent[]) {
    const existing = await Level.query({ client: this.#client }).where('course_id', course.id)
    const byDifficulty = new Map<string, Level>()
    for (const level of existing) {
      byDifficulty.set(level.difficulty, level)
    }

    const kept = new Set<number>()
    for (const content of levels) {
      let level = byDifficulty.get(content.difficulty)
      if (!level) {
        level = new Level()
        level.courseId = course.id
        level.difficulty = content.difficulty
      }
      level.merge({
        title: content.title,
        position: LEVEL_POSITIONS[content.difficulty],
        isPublished: true,
      })
      await this.#save(level)
      kept.add(level.id)

      await this.#syncLessons(
        level,
        content.lessons,
        `${course.language}/${course.slug}/${level.difficulty}`
      )
      await this.#syncExercise(level, content.exercise)
    }

    for (const level of existing) {
      if (!kept.has(level.id)) {
        await this.#unpublish(level, {
          kind: 'niveau',
          path: `${course.language}/${course.slug}/${level.difficulty}`,
          title: level.title,
        })
      }
    }
  }

  async #syncLessons(level: Level, lessons: LessonContent[], levelPath: string) {
    const existing = await Lesson.query({ client: this.#client })
      .where('level_id', level.id)
      .orderBy('position')
    const bySlug = new Map<string, Lesson>()
    for (const lesson of existing) {
      bySlug.set(lesson.slug, lesson)
    }

    const kept = new Set<number>()
    let position = 0
    for (const content of lessons) {
      position++
      let lesson = bySlug.get(content.slug)
      if (!lesson) {
        lesson = new Lesson()
        lesson.levelId = level.id
        lesson.slug = content.slug
      }
      lesson.merge({
        kind: content.kind,
        title: content.title,
        position,
        quizPassScore: content.quizPassScore ?? 80,
        isPublished: true,
      })
      await this.#save(lesson)
      kept.add(lesson.id)

      await this.#syncSteps(lesson, content.steps)
      await this.#syncQuiz(lesson, content.quiz)
    }

    /**
     * Les leçons retirées des fichiers sont dépubliées et rangées après les
     * leçons publiées, pour libérer leur position (contrainte unique différée).
     */
    for (const lesson of existing) {
      if (!kept.has(lesson.id)) {
        position++
        lesson.position = position
        await this.#unpublish(lesson, {
          kind: 'leçon',
          path: `${levelPath}/${lesson.slug}`,
          title: lesson.title,
        })
      }
    }
  }

  async #syncSteps(lesson: Lesson, steps: StepContent[]) {
    const existing = await LessonStep.query({ client: this.#client }).where('lesson_id', lesson.id)
    const byPosition = new Map<number, LessonStep>()
    for (const step of existing) {
      byPosition.set(step.position, step)
    }

    let position = 0
    for (const content of steps) {
      position++
      let step = byPosition.get(position)
      if (!step) {
        step = new LessonStep()
        step.lessonId = lesson.id
        step.position = position
      }
      step.merge({
        type: content.type,
        content: content.content,
        code: content.code ?? null,
        codeLanguage: content.codeLanguage ?? null,
      })
      await this.#save(step)
    }

    for (const step of existing) {
      if (step.position > steps.length) {
        await this.#delete(step)
      }
    }
  }

  async #syncQuiz(lesson: Lesson, questions: QuestionContent[]) {
    const existing = await QuizQuestion.query({ client: this.#client }).where(
      'lesson_id',
      lesson.id
    )
    const byPosition = new Map<number, QuizQuestion>()
    for (const question of existing) {
      byPosition.set(question.position, question)
    }

    let position = 0
    for (const content of questions) {
      position++
      let question = byPosition.get(position)
      if (!question) {
        question = new QuizQuestion()
        question.lessonId = lesson.id
        question.position = position
      }
      question.merge({
        question: content.question,
        explanation: content.explanation ?? null,
      })
      await this.#save(question)

      await this.#syncOptions(question, content)
    }

    for (const question of existing) {
      if (question.position > questions.length) {
        await this.#delete(question)
      }
    }
  }

  async #syncOptions(question: QuizQuestion, content: QuestionContent) {
    let correctPosition = 0
    let index = 0
    for (const option of content.options) {
      index++
      if (option.correct === true) {
        correctPosition = index
      }
    }

    /**
     * L'index unique partiel (une seule bonne réponse) n'est pas différable :
     * on retire d'abord l'ancienne bonne réponse si elle change de place.
     */
    const reset = await QuizOption.query({ client: this.#client })
      .where('question_id', question.id)
      .where('is_correct', true)
      .whereNot('position', correctPosition)
      .update({ is_correct: false })
    this.#report.updated += Number(reset)

    const existing = await QuizOption.query({ client: this.#client }).where(
      'question_id',
      question.id
    )
    const byPosition = new Map<number, QuizOption>()
    for (const option of existing) {
      byPosition.set(option.position, option)
    }

    let position = 0
    for (const optionContent of content.options) {
      position++
      let option = byPosition.get(position)
      if (!option) {
        option = new QuizOption()
        option.questionId = question.id
        option.position = position
      }
      option.merge({
        label: optionContent.label,
        isCorrect: position === correctPosition,
      })
      await this.#save(option)
    }

    for (const option of existing) {
      if (option.position > content.options.length) {
        await this.#delete(option)
      }
    }
  }

  async #syncExercise(level: Level, content: ExerciseContent) {
    let exercise = await LevelExercise.query({ client: this.#client })
      .where('level_id', level.id)
      .first()
    if (!exercise) {
      exercise = new LevelExercise()
      exercise.levelId = level.id
    }
    exercise.merge({
      type: content.type ?? 'code',
      title: content.title,
      instructions: content.instructions,
      language: content.language,
      starterCode: content.starterCode ?? '',
      previewHtml: content.previewHtml ?? null,
      checks: content.checks,
      solution: content.solution,
      passScore: content.passScore ?? 70,
    })
    await this.#save(exercise)
  }

  async #delete(model: LucidRow) {
    model.useTransaction(this.#client)
    await model.delete()
    this.#report.deleted++
  }
}
