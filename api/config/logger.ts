import env from '#start/env'
import app from '@adonisjs/core/services/app'
import { defineConfig, syncDestination, targets } from '@adonisjs/core/logger'

export const REDACTED_PATHS = [
  'password',
  'passwordConfirmation',
  'token',
  'code',
  '*.password',
  '*.passwordConfirmation',
  '*.token',
  'body.code',
  '*.body.code',
  'cookie',
  'authorization',
  '*.cookie',
  '*.authorization',
  '*["x-csrf-token"]',
  '*["set-cookie"]',
  '*.headers.cookie',
  '*.headers.authorization',
  '*.headers["x-csrf-token"]',
  '*.headers["set-cookie"]',
  // Jetons et secret OAuth (connexion avec Google)
  'client_secret',
  '*.client_secret',
  'access_token',
  '*.access_token',
  'refresh_token',
  '*.refresh_token',
  'id_token',
  '*.id_token',
]

/**
 * Hors production, les journaux sont écrits tout de suite (destination synchrone).
 */
let destination: Awaited<ReturnType<typeof syncDestination>> | undefined
if (!app.inProduction) {
  destination = await syncDestination()
}

const loggerConfig = defineConfig({
  /**
   * Default logger name used by ctx.logger and app logger calls.
   */
  default: 'app',

  loggers: {
    app: {
      /**
       * Toggle this logger on/off.
       */
      enabled: true,

      /**
       * Logger name shown in log records.
       */
      name: env.get('APP_NAME'),

      /**
       * Minimum level to output (trace, debug, info, warn, error, fatal).
       */
      level: env.get('LOG_LEVEL'),

      /**
       * Les secrets ne doivent jamais arriver dans les journaux : s'ils sont
       * passés au logger par erreur, ils sont remplacés par « [masqué] ».
       * (`code` seulement dans un corps de requête : le `code` des erreurs,
       * comme E_ROW_NOT_FOUND, reste visible.)
       */
      redact: {
        paths: REDACTED_PATHS,
        censor: '[masqué]',
      },

      /**
       * Use sync destination in non-production for immediate flush.
       */
      destination,

      /**
       * Configure where logs are written.
       */
      transport: {
        targets: [targets.file({ destination: 1 })],
      },
    },
  },
})

export default loggerConfig

/**
 * Inferring types for the list of loggers you have configured
 * in your application.
 */
declare module '@adonisjs/core/types' {
  export interface LoggersList extends InferLoggers<typeof loggerConfig> {}
}
