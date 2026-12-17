import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import env from '#start/env'
import { flushErrorTracking, reportError } from '#services/error_tracking'

/**
 * node ace sentry:test
 *
 * Envoie une fausse erreur à Sentry pour vérifier le réglage. Elle contient
 * exprès un faux email, une fausse adresse IP et une fausse valeur SQL :
 * dans Sentry, ils doivent apparaître masqués ([email], [ip], [valeur]).
 */
export default class SentryTestCommand extends BaseCommand {
  static commandName = 'sentry:test'
  static description = 'Envoie une fausse erreur à Sentry (vérifie le nettoyage)'
  static options: CommandOptions = { startApp: true }

  async run() {
    if (!env.get('SENTRY_DSN')) {
      this.logger.error('SENTRY_DSN est vide : Sentry est désactivé')
      this.exitCode = 1
      return
    }
    reportError(
      new Error(
        'Test Sentry (à ignorer) : Key (email)=(test@exemple.com) depuis 203.0.113.5 code 123456'
      ),
      500,
      { method: 'CLI', route: 'sentry:test' }
    )
    if (await flushErrorTracking(5000)) {
      this.logger.success(
        'Erreur de test envoyée : vérifie dans Sentry que les valeurs sont masquées'
      )
    } else {
      this.logger.error('Envoi à Sentry impossible (réseau ? DSN ?)')
      this.exitCode = 1
    }
  }
}
