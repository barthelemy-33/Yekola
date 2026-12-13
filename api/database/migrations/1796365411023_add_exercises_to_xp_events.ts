import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * XP des exercices de fin de niveau (F5).
 *
 * - source 'exercise' : 1re réussite d'un exercice (20 XP, 30 si elle fait
 *   sauter le niveau par test), une seule fois par exercice ;
 * - source 'exercise_redo' : réussite d'un exercice déjà réussi (2 XP), une
 *   fois par exercice et par jour.
 *
 * Une ligne vise soit une leçon (lesson, revision), soit un exercice
 * (exercise, exercise_redo), jamais les deux. Les index uniques partiels
 * tiennent même avec deux soumissions en même temps.
 */
export default class extends BaseSchema {
  protected tableName = 'xp_events'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropChecks(['xp_events_source_check', 'xp_events_lesson_check'])
      table
        .integer('level_exercise_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('level_exercises')
        .onDelete('RESTRICT')
        .index()
      table.check(
        "source IN ('lesson', 'revision', 'exercise', 'exercise_redo')",
        [],
        'xp_events_source_check'
      )
      table.check(
        `(source IN ('lesson', 'revision') AND lesson_id IS NOT NULL AND level_exercise_id IS NULL)
         OR (source IN ('exercise', 'exercise_redo') AND level_exercise_id IS NOT NULL AND lesson_id IS NULL)`,
        [],
        'xp_events_target_check'
      )
    })
    this.schema.raw(
      "CREATE UNIQUE INDEX xp_events_exercise_once_idx ON xp_events (user_id, level_exercise_id) WHERE source = 'exercise'"
    )
    this.schema.raw(
      "CREATE UNIQUE INDEX xp_events_exercise_redo_daily_idx ON xp_events (user_id, level_exercise_id, earned_on) WHERE source = 'exercise_redo'"
    )
  }

  async down() {
    this.schema.raw('DROP INDEX xp_events_exercise_redo_daily_idx')
    this.schema.raw('DROP INDEX xp_events_exercise_once_idx')
    this.defer(async (db) => {
      await db.from(this.tableName).whereNotNull('level_exercise_id').delete()
    })
    this.schema.alterTable(this.tableName, (table) => {
      table.dropChecks(['xp_events_source_check', 'xp_events_target_check'])
      table.dropColumn('level_exercise_id')
      table.check("source IN ('lesson', 'revision')", [], 'xp_events_source_check')
      table.check('lesson_id IS NOT NULL', [], 'xp_events_lesson_check')
    })
  }
}
