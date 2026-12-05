import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import Course from '#models/course'
import Enrollment from '#models/enrollment'
import { catalogueQueryValidator } from '#validators/catalogue'
import type { Language } from '#types/content'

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
          lessons.where('is_published', true).orderBy('position')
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
 */
export function courseSummary(course: Course, enrolled: boolean) {
  return {
    slug: course.slug,
    category: course.category,
    title: course.title,
    description: course.description,
    icon: course.icon,
    lessonsCount: Number(course.$extras.lessons_count),
    enrolled,
  }
}

/**
 * Plan d'un cours : niveaux et leçons publiés, titre de l'exercice.
 * Aucun contenu de leçon, aucune bonne réponse, aucune solution.
 */
export function coursePlan(course: Course, enrollment: Enrollment | undefined) {
  const levels = []
  for (const level of course.levels) {
    const lessons = []
    for (const lesson of level.lessons) {
      lessons.push({
        id: lesson.id,
        title: lesson.title,
        kind: lesson.kind,
        position: lesson.position,
      })
    }

    let exercise: { id: number; title: string } | null = null
    if (level.exercise) {
      exercise = { id: level.exercise.id, title: level.exercise.title }
    }

    levels.push({
      difficulty: level.difficulty,
      title: level.title,
      position: level.position,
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
    levels,
  }
}
