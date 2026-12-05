import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * HTML fixe d'aperçu pour les exercices CSS : le CSS de l'élève s'applique
 * dessus dans l'iframe d'aperçu du navigateur.
 */
export default class extends BaseSchema {
  protected tableName = 'level_exercises'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.text('preview_html').nullable()
      table.check(
        "preview_html IS NULL OR language = 'css'",
        [],
        'level_exercises_preview_html_check'
      )
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropChecks('level_exercises_preview_html_check')
      table.dropColumn('preview_html')
    })
  }
}
