import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * QCM corrigé question par question (F4).
 * - quiz_attempts : un essai d'un élève sur le QCM d'une leçon. Un seul
 *   essai en cours (finished_at nul) par élève et par leçon. À la fin,
 *   `result` garde la réponse envoyée, pour la renvoyer à l'identique si la
 *   dernière réponse est renvoyée (réponse perdue par le réseau).
 * - quiz_attempt_answers : la PREMIÈRE réponse à chaque question de l'essai,
 *   la seule qui compte (clé primaire essai + question).
 */
export default class extends BaseSchema {
  async up() {
    this.schema.createTable('quiz_attempts', (table) => {
      table.increments('id')
      table
        .integer('user_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
      table
        .integer('lesson_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('lessons')
        .onDelete('CASCADE')
      table.timestamp('started_at').notNullable()
      table.timestamp('finished_at').nullable()
      table.jsonb('result').nullable()

      table.index(['user_id', 'lesson_id'])
      table.check(
        '(finished_at IS NULL) = (result IS NULL)',
        [],
        'quiz_attempts_finished_result_check'
      )
    })
    // Un seul essai en cours par élève et par leçon.
    this.schema.raw(
      'CREATE UNIQUE INDEX quiz_attempts_one_open_idx ON quiz_attempts (user_id, lesson_id) WHERE finished_at IS NULL'
    )

    this.schema.createTable('quiz_attempt_answers', (table) => {
      table
        .integer('attempt_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('quiz_attempts')
        .onDelete('CASCADE')
      table
        .integer('question_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('quiz_questions')
        .onDelete('CASCADE')
      table
        .integer('option_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('quiz_options')
        .onDelete('CASCADE')
      table.boolean('correct').notNullable()
      // Rang de la réponse dans l'essai (1, 2…) : la dernière termine l'essai.
      table.smallint('answer_order').notNullable()
      table.timestamp('created_at').notNullable()

      table.primary(['attempt_id', 'question_id'])
      table.unique(['attempt_id', 'answer_order'])
    })
  }

  async down() {
    this.schema.dropTable('quiz_attempt_answers')
    this.schema.dropTable('quiz_attempts')
  }
}
