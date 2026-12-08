import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Date à laquelle l'email du compte a été vérifié (code à 6 chiffres reçu
 * par email, ou mot de passe réinitialisé). Vide tant que ce n'est pas fait :
 * on peut apprendre sans, mais certaines actions l'exigent (relier Google,
 * plus tard le paiement).
 */
export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.timestamp('email_verified_at').nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('email_verified_at')
    })
  }
}
