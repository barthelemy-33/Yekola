import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Valeurs acceptées pour les réponses d'onboarding (voir app/types/onboarding.ts).
 * Les valeurs sont recopiées ici volontairement : une migration doit rester
 * figée, même si les listes changent plus tard (via une nouvelle migration).
 */
export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.check(
        `onboarding_goal IS NULL OR onboarding_goal IN (
          'trouver_emploi', 'changer_de_metier', 'freelance', 'creer_projet', 'etudes', 'curiosite'
        )`,
        [],
        'users_onboarding_goal_check'
      )
      table.check(
        "onboarding_experience IS NULL OR onboarding_experience IN ('jamais', 'un_peu', 'bases', 'regulier')",
        [],
        'users_onboarding_experience_check'
      )
      table.check(
        'onboarding_daily_minutes IS NULL OR onboarding_daily_minutes IN (5, 10, 15, 30)',
        [],
        'users_onboarding_daily_minutes_check'
      )
      table.check(
        `onboarding_source IS NULL OR onboarding_source IN (
          'bouche_a_oreille', 'whatsapp', 'facebook', 'tiktok', 'youtube',
          'instagram', 'telegram', 'ecole', 'recherche', 'autre'
        )`,
        [],
        'users_onboarding_source_check'
      )
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropChecks([
        'users_onboarding_goal_check',
        'users_onboarding_experience_check',
        'users_onboarding_daily_minutes_check',
        'users_onboarding_source_check',
      ])
    })
  }
}
