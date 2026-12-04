import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'lesson_steps'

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
      table.smallint('position').notNullable()
      table.string('type', 20).notNullable()
      table.text('content').notNullable()
      table.text('code').nullable()
      table.string('code_language', 10).nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['lesson_id', 'position'])
      table.check("type IN ('explication', 'exemple')", [], 'lesson_steps_type_check')
      table.check(
        "code_language IS NULL OR code_language IN ('html', 'css', 'js')",
        [],
        'lesson_steps_code_language_check'
      )
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
