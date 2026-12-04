import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import {
  ONBOARDING_DAILY_MINUTES,
  ONBOARDING_EXPERIENCES,
  ONBOARDING_GOALS,
  ONBOARDING_SOURCES,
} from '#types/onboarding'
import { createUser, isolateEachTest } from '#tests/helpers/auth'
import { expectViolation } from '#tests/helpers/content'

/**
 * Les listes de app/types/onboarding.ts et les contraintes CHECK de la base
 * doivent rester identiques : chaque valeur des listes est acceptée, toute
 * autre valeur est refusée.
 */
const QUESTIONS = [
  { column: 'onboarding_goal', values: ONBOARDING_GOALS, invalid: 'devenir_riche' },
  { column: 'onboarding_experience', values: ONBOARDING_EXPERIENCES, invalid: 'expert' },
  { column: 'onboarding_daily_minutes', values: ONBOARDING_DAILY_MINUTES, invalid: 7 },
  { column: 'onboarding_source', values: ONBOARDING_SOURCES, invalid: 'radio' },
]

test.group('Base | contraintes de l’onboarding', (group) => {
  isolateEachTest(group)

  for (const question of QUESTIONS) {
    test(`${question.column} : les valeurs de la liste sont acceptées, les autres refusées`, async ({
      assert,
    }) => {
      const user = await createUser()

      for (const value of question.values) {
        await db
          .from('users')
          .where('id', user.id)
          .update({ [question.column]: value })
      }
      await db
        .from('users')
        .where('id', user.id)
        .update({ [question.column]: null })

      await expectViolation(assert, `users_${question.column}_check`, (trx) =>
        trx
          .from('users')
          .where('id', user.id)
          .update({ [question.column]: question.invalid })
      )
    })
  }

  test('onboarding_daily_minutes est un entier', async ({ assert }) => {
    const rows = await db.rawQuery(
      "select data_type from information_schema.columns where table_name = 'users' and column_name = 'onboarding_daily_minutes'"
    )
    assert.equal(rows.rows[0].data_type, 'smallint')
  })
})
