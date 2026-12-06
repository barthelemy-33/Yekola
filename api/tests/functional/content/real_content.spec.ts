import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import Course from '#models/course'
import ContentSync from '#services/content/content_sync'
import { loadContent } from '#services/content/load_content'
import { isolateEachTest } from '#tests/helpers/auth'
import type { CourseContent, QuestionContent } from '#types/content'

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

const CODE_SPAN = /`[^`]*`/g

/**
 * Le front affiche le Markdown avec le HTML brut désactivé : tout le code
 * doit être entre accents graves. On retire les passages entre accents
 * graves, puis on cherche une balise, un commentaire ou une entité restés
 * en dehors.
 */
function codeOutsideBackticks(text: string) {
  const outside = text.replace(CODE_SPAN, '')
  return /<[a-z!/]/i.test(outside) || /&[a-z#0-9]+;/i.test(outside)
}

/**
 * Question « de code » (repère minimal, pas une garantie pédagogique) :
 * un code à compléter (___), un extrait de code dans la question, ou au
 * moins deux réponses écrites en code.
 */
function isCodeQuestion(question: QuestionContent) {
  if (question.question.includes('___')) {
    return true
  }
  for (const span of question.question.match(CODE_SPAN) ?? []) {
    if (span.length >= 14) {
      return true
    }
  }
  let codeOptions = 0
  for (const option of question.options) {
    if (CODE_SPAN.test(option.label)) {
      codeOptions++
    }
    CODE_SPAN.lastIndex = 0
  }
  return codeOptions >= 2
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

  test('règles de rédaction : leçons, étapes, exemples, QCM et exercices', async ({ assert }) => {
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

          const texts: string[] = []
          for (const step of lesson.steps) {
            texts.push(step.content)
          }
          let codeQuestions = 0
          for (const question of lesson.quiz) {
            texts.push(question.question)
            if (question.explanation) {
              texts.push(question.explanation)
            }
            for (const option of question.options) {
              texts.push(option.label)
            }
            if (isCodeQuestion(question)) {
              codeQuestions++
            }
          }
          for (const text of texts) {
            assert.isFalse(
              codeOutsideBackticks(text),
              `${lessonWhere} : code hors accents graves dans « ${text} »`
            )
          }
          assert.isAtLeast(codeQuestions, 2, `${lessonWhere} : au moins 2 questions de code`)
        }

        const exercise = level.exercise
        const texts = [exercise.instructions]
        for (const check of exercise.checks) {
          texts.push(check.label)
          if (check.hint) {
            texts.push(check.hint)
          }
        }
        for (const text of texts) {
          assert.isFalse(
            codeOutsideBackticks(text),
            `${where}/exercice : code hors accents graves dans « ${text} »`
          )
        }
        assert.isAtLeast(exercise.checks.length, 8, `${where} : 8 à 10 vérifications`)
        assert.isAtMost(exercise.checks.length, 10, `${where} : 8 à 10 vérifications`)
        assert.isNotEmpty(exercise.starterCode?.trim(), `${where} : code de départ`)
      }
    }
  })
})
