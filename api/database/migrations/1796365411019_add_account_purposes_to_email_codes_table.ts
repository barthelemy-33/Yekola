import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Deux nouveaux usages des codes à 6 chiffres, pour les comptes sans mot de
 * passe (créés avec Google) : confirmer un changement d'email et confirmer
 * la suppression du compte.
 */
export default class extends BaseSchema {
  protected tableName = 'email_codes'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropChecks(['email_codes_purpose_check'])
      table.check(
        "purpose IN ('reset_password', 'verify_email', 'change_email', 'delete_account')",
        [],
        'email_codes_purpose_check'
      )
    })
  }

  async down() {
    this.defer(async (db) => {
      await db.from(this.tableName).whereIn('purpose', ['change_email', 'delete_account']).delete()
    })
    this.schema.alterTable(this.tableName, (table) => {
      table.dropChecks(['email_codes_purpose_check'])
      table.check("purpose IN ('reset_password', 'verify_email')", [], 'email_codes_purpose_check')
    })
  }
}
