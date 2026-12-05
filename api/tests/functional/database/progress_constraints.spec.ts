import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import User from '#models/user'
import Enrollment from '#models/enrollment'
import LevelExercise from '#models/level_exercise'
import UserProgress from '#models/user_progress'
import { DateTime } from 'luxon'
import { createUser, isolateEachTest } from '#tests/helpers/auth'
import { createCourse, expectViolation } from '#tests/helpers/content'

async function count(table: string) {
  const rows = await db.from(table).count('* as total')
  return Number(rows[0].total)
}

test.group('Base | contraintes de la progression', (group) => {
  isolateEachTest(group)

  test('une ligne de progression vise exactement une cible', async ({ assert }) => {
    const user = await createUser()
    const { level, lesson } = await createCourse()

    await expectViolation(assert, 'user_progress_one_target_check', (trx) =>
      UserProgress.create({ userId: user.id }, { client: trx })
    )
    await expectViolation(assert, 'user_progress_one_target_check', (trx) =>
      UserProgress.create(
        { userId: user.id, lessonId: lesson.id, levelId: level.id, validationMethod: 'termine' },
        { client: trx }
      )
    )

    await UserProgress.create({ userId: user.id, lessonId: lesson.id })
  })

  test('validation_method : seulement et obligatoirement sur un niveau', async ({ assert }) => {
    const user = await createUser()
    const { level, lesson } = await createCourse()

    await expectViolation(assert, 'user_progress_validation_method_check', (trx) =>
      UserProgress.create(
        { userId: user.id, lessonId: lesson.id, validationMethod: 'termine' },
        { client: trx }
      )
    )
    await expectViolation(assert, 'user_progress_validation_method_check', (trx) =>
      UserProgress.create({ userId: user.id, levelId: level.id }, { client: trx })
    )
    await expectViolation(assert, 'user_progress_validation_method_values_check', (trx) =>
      UserProgress.create(
        // @ts-expect-error valeur volontairement invalide
        { userId: user.id, levelId: level.id, validationMethod: 'triche' },
        { client: trx }
      )
    )

    await UserProgress.create({
      userId: user.id,
      levelId: level.id,
      validationMethod: 'saute_par_test',
    })
  })

  test('supprimer du contenu déjà commencé est refusé', async ({ assert }) => {
    const user = await createUser()
    const { course, level, lesson } = await createCourse()
    const exercise = await LevelExercise.create({
      levelId: level.id,
      title: 'Ex',
      instructions: 'i',
      language: 'html',
      checks: [{ label: 'h1', kind: 'html_element_exists', selector: 'h1' }],
      solution: '<h1></h1>',
    })
    await UserProgress.create({ userId: user.id, lessonId: lesson.id })
    await UserProgress.create({ userId: user.id, levelExerciseId: exercise.id, attempts: 1 })
    await Enrollment.create({
      userId: user.id,
      courseId: course.id,
      startedAt: DateTime.now(),
      lastActivityAt: DateTime.now(),
    })

    await expectViolation(assert, 'user_progress_lesson_id_foreign', (trx) =>
      lesson.useTransaction(trx).delete()
    )
    await expectViolation(assert, 'user_progress_level_exercise_id_foreign', (trx) =>
      exercise.useTransaction(trx).delete()
    )
    await expectViolation(assert, 'enrollments_course_id_foreign', (trx) =>
      course.useTransaction(trx).delete()
    )
  })

  test('supprimer un utilisateur supprime sa progression et ses inscriptions', async ({
    assert,
  }) => {
    const user = await createUser()
    const { course, lesson } = await createCourse()
    await UserProgress.create({ userId: user.id, lessonId: lesson.id })
    await Enrollment.create({
      userId: user.id,
      courseId: course.id,
      startedAt: DateTime.now(),
      lastActivityAt: DateTime.now(),
    })

    await user.delete()

    assert.equal(await count('user_progress'), 0)
    assert.equal(await count('enrollments'), 0)
    assert.equal(await count('lessons'), 1, 'le contenu, lui, reste')
  })

  test('locale utilisateur hors fr/en refusée', async ({ assert }) => {
    const user = await createUser()

    await expectViolation(assert, 'users_locale_check', (trx) =>
      User.query({ client: trx }).where('id', user.id).update({ locale: 'de' })
    )
  })
})
