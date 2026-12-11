import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import Course from '#models/course'
import Enrollment from '#models/enrollment'
import { catalogueQueryValidator } from '#validators/catalogue'
import type { Language, ValidationMethod } from '#types/content'
import type { CourseProgress, ItemStatus, LevelStatus } from '#services/course_progress'

/**
 * Langue du catalogue :
 * - utilisateur connecté : toujours sa locale (?language est ignoré) ;
 * - visiteur : ?language=fr|en, fr par défaut (422 si valeur inconnue).
 */
export async function catalogueLanguage({ auth, request }: HttpContext): Promise<Language> {
  if (auth.user) {
    return auth.user.locale
  }
  const { language } = await request.validateUsing(catalogueQueryValidator, {
    data: request.qs(),
  })
  return language ?? 'fr'
}

/**
 * Cours publiés d'une langue, dans l'ordre du catalogue, avec le nombre
 * de leçons publiées (dans des niveaux publiés).
 */
export function publishedCourses(language: Language) {
  return Course.query()
    .where('language', language)
    .where('is_published', true)
    .select('courses.*')
    .select(
      db.raw(`(
        select count(*)::int from lessons
        join levels on levels.id = lessons.level_id
        where levels.course_id = courses.id
          and levels.is_published = true
          and lessons.is_published = true
      ) as lessons_count`)
    )
    .orderBy('position')
}

/**
 * Cours publié d'une langue, avec ses niveaux et leçons PUBLIÉS uniquement.
 * Renvoie null si le cours est inconnu, non publié ou dans l'autre langue.
 */
export function findPublishedCourse(language: Language, slug: string) {
  return Course.query()
    .where('language', language)
    .where('slug', slug)
    .where('is_published', true)
    .preload('levels', (levels) => {
      levels
        .where('is_published', true)
        .orderBy('position')
        .preload('exercise')
        .preload('lessons', (lessons) => {
          lessons.where('is_published', true).orderBy('position').withCount('steps')
        })
    })
    .first()
}

/**
 * Inscriptions de l'utilisateur, indexées par cours.
 */
export async function enrollmentsByCourse(userId: number | undefined, courseIds: number[]) {
  const map = new Map<number, Enrollment>()
  if (userId === undefined || courseIds.length === 0) {
    return map
  }
  const enrollments = await Enrollment.query()
    .where('user_id', userId)
    .whereIn('course_id', courseIds)
  for (const enrollment of enrollments) {
    map.set(enrollment.courseId, enrollment)
  }
  return map
}

/**
 * Résumé d'un cours pour le catalogue : aucun contenu de leçon.
 * `percent` : progression pour un cours suivi, null sinon.
 */
export function courseSummary(course: Course, enrolled: boolean, percent: number | null) {
  return {
    slug: course.slug,
    category: course.category,
    title: course.title,
    description: course.description,
    icon: course.icon,
    lessonsCount: Number(course.$extras.lessons_count),
    enrolled,
    percent,
  }
}

/**
 * Plan d'un cours : niveaux et leçons publiés avec leur statut (cadenas),
 * titre de l'exercice, pourcentage et étape suivante.
 * Aucun contenu de leçon, aucune bonne réponse, aucune solution.
 *
 * Pour un visiteur ou un non-inscrit, `preview` vaut true : les statuts
 * sont ceux d'un nouvel élève (aperçu du parcours), pas les siens.
 *
 * Par leçon : `stepsCount` (nombre d'étapes) et `started` (l'élève inscrit
 * l'a déjà ouverte ; toujours faux en aperçu).
 */
export function coursePlan(
  course: Course,
  enrollment: Enrollment | undefined,
  progress: CourseProgress,
  opened: Set<number> = new Set()
) {
  const levelStates = new Map<number, CourseProgress['levels'][number]>()
  const lessonStatuses = new Map<number, ItemStatus>()
  for (const level of progress.levels) {
    levelStates.set(level.id, level)
    for (const lesson of level.lessons) {
      lessonStatuses.set(lesson.id, lesson.status)
    }
  }

  const levels = []
  for (const level of course.levels) {
    const state = levelStates.get(level.id)
    const lessons = []
    for (const lesson of level.lessons) {
      lessons.push({
        id: lesson.id,
        title: lesson.title,
        kind: lesson.kind,
        position: lesson.position,
        status: lessonStatuses.get(lesson.id) ?? 'locked',
        stepsCount: Number(lesson.$extras.steps_count),
        started: opened.has(lesson.id),
      })
    }

    let exercise: { id: number; title: string; status: ItemStatus } | null = null
    if (level.exercise) {
      let status: ItemStatus = 'locked'
      if (state && state.exercise) {
        status = state.exercise.status
      }
      exercise = { id: level.exercise.id, title: level.exercise.title, status }
    }

    let levelStatus: LevelStatus = 'locked'
    let validationMethod: ValidationMethod | null = null
    if (state) {
      levelStatus = state.status
      validationMethod = state.validationMethod
    }

    levels.push({
      difficulty: level.difficulty,
      title: level.title,
      position: level.position,
      status: levelStatus,
      validationMethod,
      lessons,
      exercise,
    })
  }

  let startedAt: string | null = null
  if (enrollment) {
    startedAt = enrollment.startedAt.toISO()
  }

  return {
    slug: course.slug,
    category: course.category,
    title: course.title,
    description: course.description,
    icon: course.icon,
    enrolled: enrollment !== undefined,
    startedAt,
    preview: enrollment === undefined,
    progress: {
      percent: progress.percent,
      next: progress.next,
      courseCompleted: progress.courseCompleted,
    },
    levels,
  }
}

/**
 * Leçons du cours que l'élève a déjà ouvertes (une ligne de progression existe).
 */
export async function openedLessonIds(userId: number, course: Course) {
  const ids: number[] = []
  for (const level of course.levels) {
    for (const lesson of level.lessons) {
      ids.push(lesson.id)
    }
  }
  const opened = new Set<number>()
  if (ids.length === 0) {
    return opened
  }
  const rows = await db
    .from('user_progress')
    .where('user_id', userId)
    .whereIn('lesson_id', ids)
    .select('lesson_id')
  for (const row of rows) {
    opened.add(row.lesson_id)
  }
  return opened
}
