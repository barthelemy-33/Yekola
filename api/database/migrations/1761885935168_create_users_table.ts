import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('full_name', 100).notNullable()
      table.string('email', 254).notNullable().unique()
      table.string('password').notNullable()

      // Questions d'onboarding : toutes facultatives
      table.string('onboarding_goal', 50).nullable()
      table.string('onboarding_experience', 50).nullable()
      table.smallint('onboarding_daily_minutes').nullable()
      table.string('onboarding_source', 50).nullable()
      // Rempli quand l'utilisateur répond OU passe les questions
      table.timestamp('onboarding_completed_at').nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
