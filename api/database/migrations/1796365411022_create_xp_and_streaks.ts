import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * XP, série de jours et objectif de série (Phase 4 avancée). Tout est
 * calculé par le serveur ; un invité n'a rien tant qu'il n'a pas de compte.
 *
 * users :
 * - timezone : fuseau de l'élève (nom IANA), pour savoir quel jour il est
 *   chez lui ; timezone_changed_at : dernier changement (un par 24 h) ;
 * - xp_total : somme de ses xp_events (cache, mis à jour dans la même
 *   transaction) ;
 * - streak_count, streak_best, streak_last_day : série en cours (cache des
 *   activity_days), meilleure série, dernier jour actif ;
 * - streak_goal : objectif de série choisi (7, 14 ou 30 jours, ou aucun).
 *
 * xp_events : chaque gain d'XP. Index uniques partiels : une leçon ne
 * rapporte ses XP de réussite qu'une fois, une révision qu'une fois par
 * leçon et par jour, même avec deux requêtes en même temps.
 *
 * activity_days : les jours (chez l'élève) où il a réussi au moins une leçon.
 */
export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('users', (table) => {
      table.string('timezone', 64).notNullable().defaultTo('Africa/Kinshasa')
      table.timestamp('timezone_changed_at').nullable()
      table.integer('xp_total').notNullable().defaultTo(0)
      table.integer('streak_count').notNullable().defaultTo(0)
      table.integer('streak_best').notNullable().defaultTo(0)
      table.date('streak_last_day').nullable()
      table.smallint('streak_goal').nullable()
      table.check('xp_total >= 0', [], 'users_xp_total_check')
      table.check(
        'streak_count >= 0 AND streak_best >= streak_count',
        [],
        'users_streak_count_check'
      )
      table.check(
        'streak_goal IS NULL OR streak_goal IN (7, 14, 30)',
        [],
        'users_streak_goal_check'
      )
    })

    this.schema.createTable('xp_events', (table) => {
      table.increments('id')
      table
        .integer('user_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
      table.string('source', 20).notNullable()
      table
        .integer('lesson_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('lessons')
        .onDelete('RESTRICT')
        .index()
      table.smallint('amount').notNullable()
      // Jour chez l'élève (son fuseau), au moment du gain
      table.date('earned_on').notNullable()
      table.timestamp('created_at').notNullable()

      table.index(['user_id', 'earned_on'])
      table.check("source IN ('lesson', 'revision')", [], 'xp_events_source_check')
      table.check('lesson_id IS NOT NULL', [], 'xp_events_lesson_check')
      table.check('amount > 0', [], 'xp_events_amount_check')
    })
    this.schema.raw(
      "CREATE UNIQUE INDEX xp_events_lesson_once_idx ON xp_events (user_id, lesson_id) WHERE source = 'lesson'"
    )
    this.schema.raw(
      "CREATE UNIQUE INDEX xp_events_revision_daily_idx ON xp_events (user_id, lesson_id, earned_on) WHERE source = 'revision'"
    )

    this.schema.createTable('activity_days', (table) => {
      table
        .integer('user_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
      table.date('day').notNullable()
      table.timestamp('created_at').notNullable()
      table.primary(['user_id', 'day'])
    })
  }

  async down() {
    this.schema.dropTable('activity_days')
    this.schema.dropTable('xp_events')
    this.schema.alterTable('users', (table) => {
      table.dropChecks([
        'users_xp_total_check',
        'users_streak_count_check',
        'users_streak_goal_check',
      ])
      table.dropColumn('streak_goal')
      table.dropColumn('streak_last_day')
      table.dropColumn('streak_best')
      table.dropColumn('streak_count')
      table.dropColumn('xp_total')
      table.dropColumn('timezone_changed_at')
      table.dropColumn('timezone')
    })
  }
}
