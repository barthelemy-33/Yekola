import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Un cours = une langue. Le même slug (ex. « html ») peut exister en
 * français et en anglais : ce sont deux cours distincts.
 */
export default class extends BaseSchema {
  protected tableName = 'courses'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('slug', 100).notNullable()
      table.string('language', 2).notNullable().defaultTo('fr')
      table.string('title', 150).notNullable()
      table.text('description').notNullable()
      table.string('icon', 50).nullable()
      table.smallint('position').notNullable().defaultTo(0)
      // Rien n'apparaît tant qu'on ne l'a pas publié explicitement
      table.boolean('is_published').notNullable().defaultTo(false)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['language', 'slug'])
      table.check("language IN ('fr', 'en')", [], 'courses_language_check')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
