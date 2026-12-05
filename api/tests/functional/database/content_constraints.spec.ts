import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import Course from '#models/course'
import Level from '#models/level'
import Lesson from '#models/lesson'
import LessonStep from '#models/lesson_step'
import QuizQuestion from '#models/quiz_question'
import QuizOption from '#models/quiz_option'
import LevelExercise from '#models/level_exercise'
import { isolateEachTest } from '#tests/helpers/auth'
import { checkDeferredConstraints, createCourse, expectViolation } from '#tests/helpers/content'

test.group('Base | contraintes du contenu', (group) => {
  isolateEachTest(group)

  test('une seule bonne réponse par question', async ({ assert }) => {
    const { lesson } = await createCourse()
    const question = await QuizQuestion.create({
      lessonId: lesson.id,
      question: 'Q ?',
      position: 1,
    })
    await QuizOption.createMany([
      { questionId: question.id, label: 'A', isCorrect: true, position: 1 },
      { questionId: question.id, label: 'B', isCorrect: false, position: 2 },
    ])

    await expectViolation(assert, 'quiz_options_one_correct_per_question', (trx) =>
      QuizOption.create(
        { questionId: question.id, label: 'C', isCorrect: true, position: 3 },
        { client: trx }
      )
    )

    // Une autre question peut avoir sa propre bonne réponse
    const other = await QuizQuestion.create({ lessonId: lesson.id, question: 'Q2 ?', position: 2 })
    await QuizOption.create({ questionId: other.id, label: 'A', isCorrect: true, position: 1 })
  })

  test('une seule difficulté de chaque sorte par cours', async ({ assert }) => {
    const { course } = await createCourse()

    await expectViolation(assert, 'levels_course_id_difficulty_unique', (trx) =>
      Level.create(
        { courseId: course.id, difficulty: 'debutant', position: 2, title: 'Doublon' },
        { client: trx }
      )
    )
  })

  test("type d'étape inconnu refusé", async ({ assert }) => {
    const { lesson } = await createCourse()

    await expectViolation(assert, 'lesson_steps_type_check', (trx) =>
      LessonStep.create(
        // @ts-expect-error valeur volontairement invalide
        { lessonId: lesson.id, position: 1, type: 'video', content: 'x' },
        { client: trx }
      )
    )
    await LessonStep.create({ lessonId: lesson.id, position: 1, type: 'exemple', content: 'x' })
  })

  test('même slug dans deux langues accepté, deux fois dans la même langue refusé', async ({
    assert,
  }) => {
    await createCourse('html', 'fr')
    await createCourse('html', 'en')

    await expectViolation(assert, 'courses_language_slug_unique', (trx) =>
      Course.create(
        { slug: 'html', language: 'fr', title: 'Doublon', description: 'x' },
        { client: trx }
      )
    )
  })

  test('langue de cours hors fr/en refusée', async ({ assert }) => {
    await expectViolation(assert, 'courses_language_check', (trx) =>
      Course.create(
        // @ts-expect-error valeur volontairement invalide
        { slug: 'html', language: 'de', title: 'HTML', description: 'x' },
        { client: trx }
      )
    )
  })

  test('is_published vaut false par défaut', async ({ assert }) => {
    const { course, level, lesson } = await createCourse()

    await course.refresh()
    await level.refresh()
    await lesson.refresh()
    assert.isFalse(course.isPublished)
    assert.isFalse(level.isPublished)
    assert.isFalse(lesson.isPublished)
  })

  test('positions de leçons : doublon refusé, échange accepté (contrainte différée)', async ({
    assert,
  }) => {
    const { level, lesson } = await createCourse()
    const second = await Lesson.create({
      levelId: level.id,
      slug: 'les-balises',
      kind: 'lecon',
      title: 'Les balises',
      position: 2,
    })

    await expectViolation(assert, 'lessons_level_id_position_unique', (trx) =>
      Lesson.create(
        { levelId: level.id, slug: 'autre', kind: 'lecon', title: 'Autre', position: 2 },
        { client: trx }
      )
    )

    // Échange des positions 1 et 2 : accepté grâce à la vérification différée
    lesson.position = 2
    await lesson.save()
    second.position = 1
    await second.save()
    await checkDeferredConstraints()
  })

  test('supprimer une leçon sans progression supprime ses étapes et son QCM', async ({
    assert,
  }) => {
    const { lesson } = await createCourse()
    await LessonStep.create({ lessonId: lesson.id, position: 1, type: 'exemple', content: 'x' })
    const question = await QuizQuestion.create({ lessonId: lesson.id, question: 'Q', position: 1 })
    await QuizOption.create({ questionId: question.id, label: 'A', isCorrect: true, position: 1 })

    await lesson.delete()

    const steps = await db.from('lesson_steps').count('* as total')
    const options = await db.from('quiz_options').count('* as total')
    assert.equal(Number(steps[0].total), 0)
    assert.equal(Number(options[0].total), 0)
  })

  test('preview_html réservé aux exercices CSS', async ({ assert }) => {
    const { level } = await createCourse()

    await expectViolation(assert, 'level_exercises_preview_html_check', (trx) =>
      LevelExercise.create(
        {
          levelId: level.id,
          title: 'Ex',
          instructions: 'i',
          language: 'html',
          previewHtml: '<h1>x</h1>',
          checks: [{ label: 'h1', kind: 'html_element_exists', selector: 'h1' }],
          solution: '<h1></h1>',
        },
        { client: trx }
      )
    )
  })

  test('catégorie de cours : programmation par défaut, valeur inconnue refusée', async ({
    assert,
  }) => {
    const { course } = await createCourse()
    await course.refresh()
    assert.equal(course.category, 'programmation')

    await Course.query().where('id', course.id).update({ category: 'bureautique' })

    await expectViolation(assert, 'courses_category_check', (trx) =>
      Course.query({ client: trx }).where('id', course.id).update({ category: 'cuisine' })
    )
  })

  test('type d’exercice : code par défaut, valeur inconnue refusée', async ({ assert }) => {
    const { level } = await createCourse()
    const exercise = await LevelExercise.create({
      levelId: level.id,
      title: 'Ex',
      instructions: 'i',
      language: 'html',
      checks: [{ label: 'h1', kind: 'html_element_exists', selector: 'h1' }],
      solution: '<h1></h1>',
    })
    await exercise.refresh()
    assert.equal(exercise.type, 'code')

    await expectViolation(assert, 'level_exercises_type_check', (trx) =>
      LevelExercise.query({ client: trx }).where('id', exercise.id).update({ type: 'quiz' })
    )
  })
})
