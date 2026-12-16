import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Avatar : liste de numéros (un par couche, voir app/types/avatar.ts), ou
 * null (initiale dans un cercle). Jamais pour un invité.
 */
export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.jsonb('avatar').nullable()
    })
    this.schema.raw(
      `ALTER TABLE users ADD CONSTRAINT users_avatar_is_array
       CHECK (avatar IS NULL OR jsonb_typeof(avatar) = 'array')`
    )
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('avatar')
    })
  }
}
