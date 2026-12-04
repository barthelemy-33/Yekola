import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Une ligne par question du QCM d'une leçon.
 */
export default class extends BaseSchema {
  protected tableName = 'quiz_questions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
        .integer('lesson_id')
        .notNullable()
        .unsigned()
        .references('id')
        .inTable('lessons')
        .onDelete('CASCADE')
      table.text('question').notNullable()
      table.text('explanation').nullable()
      table.smallint('position').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['lesson_id', 'position'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
