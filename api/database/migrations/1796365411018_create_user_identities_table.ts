import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Connexion avec Google (et plus tard d'autres fournisseurs).
 * - users.password devient facultatif : un compte créé avec Google n'a pas
 *   de mot de passe (il peut en créer un avec le code à 6 chiffres).
 * - user_identities : un compte chez un fournisseur, relié à un compte
 *   Yekola. Aucun jeton du fournisseur n'est stocké.
 */
export default class extends BaseSchema {
  protected tableName = 'user_identities'

  async up() {
    this.schema.alterTable('users', (table) => {
      table.string('password').nullable().alter()
    })

    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
        .integer('user_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
      table.string('provider', 20).notNullable()
      // Identifiant stable chez le fournisseur (`sub` chez Google)
      table.string('provider_user_id', 255).notNullable()
      table.string('email', 254).notNullable()
      table.boolean('email_verified').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()

      // Un compte Google n'est relié qu'à un seul compte Yekola…
      table.unique(['provider', 'provider_user_id'])
      // … et un compte Yekola n'a qu'un seul compte Google
      table.unique(['user_id', 'provider'])
      table.check("provider IN ('google')", [], 'user_identities_provider_check')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
    this.schema.alterTable('users', (table) => {
      table.string('password').notNullable().alter()
    })
  }
}
