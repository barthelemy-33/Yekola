import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Réponses possibles d'une question. Une seule bonne réponse par question :
 * - « au plus une » est garanti par l'index unique partiel ci-dessous ;
 * - « au moins une » est vérifié par validateContent() (seeder et content:sync).
 */
export default class extends BaseSchema {
  protected tableName = 'quiz_options'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
        .integer('question_id')
        .notNullable()
        .unsigned()
        .references('id')
        .inTable('quiz_questions')
        .onDelete('CASCADE')
      table.text('label').notNullable()
      table.boolean('is_correct').notNullable().defaultTo(false)
      table.smallint('position').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['question_id', 'position'])
      table.unique(['question_id'], {
        indexName: 'quiz_options_one_correct_per_question',
        predicate: this.knex().whereRaw('is_correct'),
      })
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
