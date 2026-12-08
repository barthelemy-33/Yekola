import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Numéro de version des sessions d'un compte. Il augmente quand toutes les
 * sessions doivent être fermées (mot de passe changé…). Chaque session garde
 * le numéro qu'elle a reçu à la connexion ; si le numéro du compte a changé
 * depuis, la session est fermée à sa prochaine requête.
 */
export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.integer('session_version').notNullable().defaultTo(0)
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('session_version')
    })
  }
}
