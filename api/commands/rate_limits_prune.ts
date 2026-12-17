import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import { pruneRateLimits } from '#services/rate_limits'

/**
 * node ace rate_limits:prune
 *
 * Efface les lignes périmées de la table `rate_limits` (adresses IP des
 * limites anti-abus). Lancée chaque jour en production par un minuteur
 * systemd (deploy/systemd/yekola-rate-limits-prune.timer).
 */
export default class RateLimitsPruneCommand extends BaseCommand {
  static commandName = 'rate_limits:prune'
  static description = 'Efface les lignes périmées des limites anti-abus (adresses IP)'
  static options: CommandOptions = { startApp: true }

  async run() {
    const deleted = await pruneRateLimits()
    this.logger.success(`${deleted} ligne(s) périmée(s) effacée(s) de rate_limits`)
  }
}
