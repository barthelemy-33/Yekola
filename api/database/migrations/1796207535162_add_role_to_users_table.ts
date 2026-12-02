import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Rôle de l'utilisateur : 'user' ou 'admin'.
 * Le rôle admin ne s'attribue jamais via l'inscription ou l'API,
 * seulement à la main en base :
 *   UPDATE users SET role = 'admin' WHERE email = '...';
 */
export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('role', 20).notNullable().defaultTo('user')
      table.check("role IN ('user', 'admin')", [], 'users_role_check')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropChecks('users_role_check')
      table.dropColumn('role')
    })
  }
}
