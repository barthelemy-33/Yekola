import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Yekola enseigne le numérique ; le MVP commence par le développement web.
 * - courses.category : 'programmation' ou 'bureautique' (programmation par défaut) ;
 * - level_exercises.type : 'code' uniquement pour l'instant (défaut 'code').
 */
export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('courses', (table) => {
      table.string('category', 30).notNullable().defaultTo('programmation')
      table.check("category IN ('programmation', 'bureautique')", [], 'courses_category_check')
    })
    this.schema.alterTable('level_exercises', (table) => {
      table.string('type', 20).notNullable().defaultTo('code')
      table.check("type IN ('code')", [], 'level_exercises_type_check')
    })
  }

  async down() {
    this.schema.alterTable('level_exercises', (table) => {
      table.dropChecks('level_exercises_type_check')
      table.dropColumn('type')
    })
    this.schema.alterTable('courses', (table) => {
      table.dropChecks('courses_category_check')
      table.dropColumn('category')
    })
  }
}
