import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Exercice de fin de niveau (sert aussi au saut de niveau par test).
 * `checks` et `solution` ne sont jamais envoyés au navigateur.
 */
export default class extends BaseSchema {
  protected tableName = 'level_exercises'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
        .integer('level_id')
        .notNullable()
        .unsigned()
        .unique()
        .references('id')
        .inTable('levels')
        .onDelete('CASCADE')
      table.string('title', 150).notNullable()
      table.text('instructions').notNullable()
      table.string('language', 10).notNullable()
      table.text('starter_code').notNullable().defaultTo('')
      table.jsonb('checks').notNullable()
      table.text('solution').notNullable()
      table.smallint('pass_score').notNullable().defaultTo(70)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.check("language IN ('html', 'css', 'js')", [], 'level_exercises_language_check')
      table.check('pass_score BETWEEN 0 AND 100', [], 'level_exercises_pass_score_check')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
