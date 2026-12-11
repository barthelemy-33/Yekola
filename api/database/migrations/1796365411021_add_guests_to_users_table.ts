import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Comptes invités (parcours d'entrée) : un visiteur qui touche « Continuer
 * sur le navigateur » reçoit une ligne `users` marquée `is_guest`, sans nom,
 * email ni mot de passe, reliée à son navigateur par la session.
 *
 * - is_guest : vrai tant que l'invité n'a pas créé son compte ;
 * - guest_started_at : début du compte comme invité (reste après la
 *   conversion en vrai compte : sert au taux de conversion) ;
 * - last_active_at : dernière activité, pour supprimer les invités inactifs
 *   depuis 30 jours (`node ace guests:prune`).
 *
 * Un vrai compte a toujours un nom et un email (contrainte en base).
 */
export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.boolean('is_guest').notNullable().defaultTo(false)
      table.timestamp('guest_started_at').nullable()
      table.timestamp('last_active_at').nullable()
      table.string('full_name', 100).nullable().alter()
      table.string('email', 254).nullable().alter()
      table.check(
        'is_guest OR (email IS NOT NULL AND full_name IS NOT NULL)',
        [],
        'users_account_identity_check'
      )
      table.check('NOT is_guest OR guest_started_at IS NOT NULL', [], 'users_guest_started_check')
    })
    this.schema.raw(
      'CREATE INDEX users_guests_last_active_idx ON users (last_active_at) WHERE is_guest'
    )
  }

  async down() {
    // Les invités n'ont pas d'email : ils ne peuvent pas rester sans la colonne.
    this.defer(async (db) => {
      await db.from('users').where('is_guest', true).delete()
    })
    this.schema.raw('DROP INDEX IF EXISTS users_guests_last_active_idx')
    this.schema.alterTable(this.tableName, (table) => {
      table.dropChecks(['users_account_identity_check', 'users_guest_started_check'])
      table.string('full_name', 100).notNullable().alter()
      table.string('email', 254).notNullable().alter()
      table.dropColumn('last_active_at')
      table.dropColumn('guest_started_at')
      table.dropColumn('is_guest')
    })
  }
}
