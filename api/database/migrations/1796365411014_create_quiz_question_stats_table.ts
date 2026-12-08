import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Compteurs agrégés des réponses aux QCM, par question : combien de fois
 * la question a été corrigée, et combien de fois la réponse était fausse.
 * Aucun lien avec l'élève : seulement des nombres, pour les statistiques
 * admin (« questions les plus ratées »). Incrémentés de façon atomique.
 */
export default class extends BaseSchema {
  protected tableName = 'quiz_question_stats'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table
        .integer('quiz_question_id')
        .unsigned()
        .primary()
        .references('id')
        .inTable('quiz_questions')
        .onDelete('CASCADE')
      table.integer('attempts').notNullable().defaultTo(0)
      table.integer('wrong').notNullable().defaultTo(0)
      table.timestamp('updated_at').notNullable()

      table.check(
        'attempts >= 0 AND wrong >= 0 AND wrong <= attempts',
        [],
        'quiz_question_stats_counts_check'
      )
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
