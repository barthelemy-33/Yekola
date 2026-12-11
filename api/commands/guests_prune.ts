import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import { GUEST_RETENTION_DAYS, pruneGuests } from '#services/guests'

/**
 * node ace guests:prune [--days=30]
 *
 * Supprime les comptes invités inactifs depuis 30 jours, avec leurs données
 * (inscriptions, progression, essais de QCM). Les stats par question gardent
 * leurs compteurs (agrégés, sans lien avec les élèves).
 *
 * À lancer chaque jour par une tâche planifiée en production (voir ROADMAP).
 */
export default class GuestsPruneCommand extends BaseCommand {
  static commandName = 'guests:prune'
  static description = 'Supprime les comptes invités inactifs (30 jours par défaut)'
  static options: CommandOptions = { startApp: true }

  @flags.number({
    description: 'Jours d’inactivité avant suppression',
    default: GUEST_RETENTION_DAYS,
  })
  declare days: number

  async run() {
    if (!Number.isInteger(this.days) || this.days < 1) {
      this.logger.error('--days doit être un nombre entier de jours, au moins 1')
      this.exitCode = 1
      return
    }
    const deleted = await pruneGuests(this.days)
    this.logger.success(`${deleted} invité(s) inactif(s) depuis ${this.days} jours supprimé(s)`)
  }
}
