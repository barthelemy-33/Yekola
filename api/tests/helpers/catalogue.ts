import { DateTime } from 'luxon'
import Course from '#models/course'
import Lesson from '#models/lesson'
import Enrollment from '#models/enrollment'
import type User from '#models/user'
import ContentSync from '#services/content/content_sync'
import { sampleContent } from '#tests/helpers/content'

/**
 * Catalogue de test :
 * - fr : html puis css (publiés), js (non publié) ;
 * - en : html (« HTML (English) »).
 */
export async function seedCatalogue() {
  const fr = sampleContent()
  const css = structuredClone(fr[0])
  css.slug = 'css'
  css.title = 'CSS'
  fr.push(css)
  await ContentSync.run('fr', fr)

  const en = sampleContent()
  en[0].title = 'HTML (English)'
  await ContentSync.run('en', en)

  await Course.create({
    slug: 'js',
    language: 'fr',
    title: 'JS',
    description: 'Bientôt',
    position: 3,
  })
}

export function findCourse(slug: string, language: 'fr' | 'en' = 'fr') {
  return Course.query().where({ slug, language }).firstOrFail()
}

/**
 * Inscription directement en base (sans passer par l'API).
 */
export async function enrollInDb(user: User, slug: string, language: 'fr' | 'en' = 'fr') {
  const course = await findCourse(slug, language)
  return Enrollment.create({
    userId: user.id,
    courseId: course.id,
    startedAt: DateTime.now(),
    lastActivityAt: DateTime.now(),
  })
}

export async function setLocale(user: User, locale: 'fr' | 'en') {
  user.locale = locale
  await user.save()
}

/**
 * Aucune bonne réponse, solution ni vérification ne doit apparaître.
 */
export const SECRET_KEYS = ['isCorrect', 'is_correct', '"correct"', 'solution', 'checks']

/**
 * Identifiant d'une leçon à partir du cours et du slug de la leçon.
 */
export async function findLessonId(
  courseSlug: string,
  lessonSlug: string,
  language: 'fr' | 'en' = 'fr'
) {
  const lesson = await Lesson.query()
    .where('slug', lessonSlug)
    .whereHas('level', (level) => {
      level.whereHas('course', (course) => {
        course.where({ slug: courseSlug, language })
      })
    })
    .firstOrFail()
  return lesson.id
}
