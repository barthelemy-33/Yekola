import env from '#start/env'
import { initErrorTracking } from '#services/error_tracking'

/**
 * Suivi des erreurs : démarré seulement si SENTRY_DSN est rempli (en
 * production, saisi à la main dans .env.production sur le serveur).
 */
const dsn = env.get('SENTRY_DSN')
if (dsn) {
  initErrorTracking({
    dsn,
    environment: env.get('NODE_ENV'),
    release: env.get('SENTRY_RELEASE'),
  })
}
