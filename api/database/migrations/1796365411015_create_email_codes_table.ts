import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Codes à 6 chiffres envoyés par email (mot de passe oublié, puis
 * vérification de l'email). Un seul code actif par compte et par usage :
 * une nouvelle demande remplace l'ancien.
 *
 * Le code n'est jamais stocké en clair : seulement une empreinte HMAC-SHA256
 * calculée avec une clé du serveur (EMAIL_CODE_SECRET), qui inclut l'usage
 * et l'utilisateur. Expiration, 5 essais au plus, usage unique (la ligne est
 * supprimée après succès ou au 5e échec).
 */
export default class extends BaseSchema {
  protected tableName = 'email_codes'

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
      table.string('purpose', 20).notNullable()
      table.string('code_hash', 64).notNullable()
      table.timestamp('expires_at').notNullable()
      table.smallint('attempts').notNullable().defaultTo(0)
      table.timestamp('created_at').notNullable()

      table.unique(['user_id', 'purpose'])
      table.check("purpose IN ('reset_password', 'verify_email')", [], 'email_codes_purpose_check')
      table.check('attempts BETWEEN 0 AND 5', [], 'email_codes_attempts_check')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
