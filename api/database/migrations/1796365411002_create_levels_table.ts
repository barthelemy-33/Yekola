import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'levels'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
        .integer('course_id')
        .notNullable()
        .unsigned()
        .references('id')
        .inTable('courses')
        .onDelete('CASCADE')
      table.string('difficulty', 20).notNullable()
      table.smallint('position').notNullable()
      table.string('title', 150).notNullable()
      table.boolean('is_published').notNullable().defaultTo(false)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      // Ces index uniques commencent par course_id : ils servent aussi
      // d'index pour la clé étrangère.
      table.unique(['course_id', 'position'])
      table.unique(['course_id', 'difficulty'])
      table.check(
        "difficulty IN ('debutant', 'intermediaire', 'difficile')",
        [],
        'levels_difficulty_check'
      )
      table.check('position BETWEEN 1 AND 3', [], 'levels_position_check')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
