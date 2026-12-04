import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Langue d'interface de l'utilisateur. Non modifiable par l'API pour
 * l'instant : le choix viendra avec l'onboarding ou le profil.
 */
export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('locale', 2).notNullable().defaultTo('fr')
      table.check("locale IN ('fr', 'en')", [], 'users_locale_check')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropChecks('users_locale_check')
      table.dropColumn('locale')
    })
  }
}
