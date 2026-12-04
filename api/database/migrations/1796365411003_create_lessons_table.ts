import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'lessons'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
        .integer('level_id')
        .notNullable()
        .unsigned()
        .references('id')
        .inTable('levels')
        .onDelete('CASCADE')
      // Identifiant stable utilisé par content:sync pour retrouver la leçon
      table.string('slug', 100).notNullable()
      table.string('kind', 20).notNullable()
      table.string('title', 150).notNullable()
      table.smallint('position').notNullable()
      table.smallint('quiz_pass_score').notNullable().defaultTo(80)
      table.boolean('is_published').notNullable().defaultTo(false)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      // Différée : vérifiée en fin de transaction, pour que content:sync
      // puisse réordonner les leçons (échanger les positions 2 et 3…).
      table.unique(['level_id', 'position'], {
        indexName: 'lessons_level_id_position_unique',
        deferrable: 'deferred',
      })
      table.unique(['level_id', 'slug'])
      table.check("kind IN ('intro', 'rappel', 'lecon')", [], 'lessons_kind_check')
      table.check('quiz_pass_score BETWEEN 0 AND 100', [], 'lessons_quiz_pass_score_check')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
