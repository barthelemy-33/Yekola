import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import Course from '#models/course'
import ContentSync from '#services/content/content_sync'
import { loadContent } from '#services/content/load_content'
import { isolateEachTest } from '#tests/helpers/auth'
import type { CourseContent } from '#types/content'

/**
 * Le vrai contenu des cours (content/) : il doit passer la synchronisation
 * (validation, solutions à 100 %, codes de départ sous le seuil) et
 * respecter les règles de rédaction de content/README.md qui se comptent.
 */
async function realContent(language: string) {
  const courses = await loadContent(app.makePath('content'), language)
  if (!courses) {
    return [] as CourseContent[]
  }
  return courses
}

test.group('Contenu réel', (group) => {
  isolateEachTest(group)

  test('le contenu français passe la synchronisation', async ({ assert }) => {
    const courses = await realContent('fr')
    assert.isAbove(courses.length, 0)

    const report = await ContentSync.run('fr', courses)
    assert.isAbove(report.created, 0)

    const html = await Course.query().where({ language: 'fr', slug: 'html' }).firstOrFail()
    assert.isTrue(html.isPublished)
  })

  test('règles de rédaction : leçons, étapes, exemples et exercices', async ({ assert }) => {
    const courses = await realContent('fr')
    for (const course of courses) {
      for (const level of course.levels) {
        const where = `${course.slug}/${level.difficulty}`
        assert.isAtLeast(level.lessons.length, 15, `${where} : 15 à 20 leçons`)
        assert.isAtMost(level.lessons.length, 20, `${where} : 15 à 20 leçons`)

        for (const lesson of level.lessons) {
          const lessonWhere = `${where}/${lesson.slug}`
          assert.isAtLeast(lesson.steps.length, 3, `${lessonWhere} : 3 à 6 étapes`)
          assert.isAtMost(lesson.steps.length, 6, `${lessonWhere} : 3 à 6 étapes`)
          for (const step of lesson.steps) {
            if (step.code) {
              const lines = step.code.split('\n').length
              assert.isBelow(lines, 10, `${lessonWhere} : exemple de moins de 10 lignes`)
            }
          }
        }

        const exercise = level.exercise
        assert.isAtLeast(exercise.checks.length, 8, `${where} : 8 à 10 vérifications`)
        assert.isAtMost(exercise.checks.length, 10, `${where} : 8 à 10 vérifications`)
        assert.isNotEmpty(exercise.starterCode?.trim(), `${where} : code de départ`)
      }
    }
  })
})
