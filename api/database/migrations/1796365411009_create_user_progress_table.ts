import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Progression : une ligne par élément suivi par un utilisateur.
 * Chaque ligne vise exactement UNE cible : une leçon, un exercice ou un niveau.
 * Les lignes « niveau » disent comment il a été validé (validation_method).
 *
 * Le contenu déjà commencé ne peut pas être supprimé (RESTRICT) : pour le
 * retirer, on le dépublie. Supprimer un utilisateur supprime sa progression.
 */
export default class extends BaseSchema {
  protected tableName = 'user_progress'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
        .integer('user_id')
        .notNullable()
        .unsigned()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
      table
        .integer('lesson_id')
        .nullable()
        .unsigned()
        .references('id')
        .inTable('lessons')
        .onDelete('RESTRICT')
        .index()
      table
        .integer('level_exercise_id')
        .nullable()
        .unsigned()
        .references('id')
        .inTable('level_exercises')
        .onDelete('RESTRICT')
        .index()
      table
        .integer('level_id')
        .nullable()
        .unsigned()
        .references('id')
        .inTable('levels')
        .onDelete('RESTRICT')
        .index()
      table.string('validation_method', 20).nullable()
      table.smallint('best_score').nullable()
      table.smallint('attempts').notNullable().defaultTo(0)
      table.text('last_code').nullable()
      table.timestamp('completed_at').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['user_id', 'lesson_id'])
      table.unique(['user_id', 'level_exercise_id'])
      table.unique(['user_id', 'level_id'])

      table.check(
        'num_nonnulls(lesson_id, level_exercise_id, level_id) = 1',
        [],
        'user_progress_one_target_check'
      )
      table.check(
        '(level_id IS NULL) = (validation_method IS NULL)',
        [],
        'user_progress_validation_method_check'
      )
      table.check(
        "validation_method IS NULL OR validation_method IN ('termine', 'saute_par_test')",
        [],
        'user_progress_validation_method_values_check'
      )
      table.check(
        'best_score IS NULL OR best_score BETWEEN 0 AND 100',
        [],
        'user_progress_best_score_check'
      )
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
