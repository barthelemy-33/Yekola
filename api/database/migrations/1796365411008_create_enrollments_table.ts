import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Cours choisis par un utilisateur.
 * Un cours suivi par des apprenants ne peut pas être supprimé (RESTRICT) :
 * pour le retirer, on le dépublie (is_published = false).
 */
export default class extends BaseSchema {
  protected tableName = 'enrollments'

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
        .integer('course_id')
        .notNullable()
        .unsigned()
        .references('id')
        .inTable('courses')
        .onDelete('RESTRICT')
        .index()
      table.timestamp('started_at').notNullable()
      table.timestamp('last_activity_at').notNullable()

      table.unique(['user_id', 'course_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
