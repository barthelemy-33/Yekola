/*
|--------------------------------------------------------------------------
| Environment variables service
|--------------------------------------------------------------------------
|
| The `Env.create` method creates an instance of the Env service. The
| service validates the environment variables and also cast values
| to JavaScript data types.
|
*/

import { Env } from '@adonisjs/core/env'
import { envProblems } from '../app/services/env_rules.js'

const env = await Env.create(new URL('../', import.meta.url), {
  // Node
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  PORT: Env.schema.number(),
  HOST: Env.schema.string({ format: 'host' }),
  LOG_LEVEL: Env.schema.string(),

  // App
  APP_KEY: Env.schema.secret(),
  APP_URL: Env.schema.string({ format: 'url', tld: false }),

  // Session
  SESSION_DRIVER: Env.schema.enum(['cookie', 'memory', 'database'] as const),

  // Database
  DB_HOST: Env.schema.string({ format: 'host' }),
  DB_PORT: Env.schema.number(),
  DB_USER: Env.schema.string(),
  DB_PASSWORD: Env.schema.string.optional(),
  DB_DATABASE: Env.schema.string(),

  /*
  |----------------------------------------------------------
  | Variables for configuring the limiter package
  |----------------------------------------------------------
  */
  LIMITER_STORE: Env.schema.enum(['database', 'memory'] as const),

  /*
  |----------------------------------------------------------
  | Emails : Mailpit (smtp) en développement, Brevo en production
  |----------------------------------------------------------
  */
  MAIL_MAILER: Env.schema.enum(['smtp', 'brevo'] as const),
  MAIL_FROM_NAME: Env.schema.string(),
  MAIL_FROM_ADDRESS: Env.schema.string({ format: 'email' }),
  SMTP_HOST: Env.schema.string.optional(),
  SMTP_PORT: Env.schema.number.optional(),
  BREVO_API_KEY: Env.schema.secret.optional(),

  /*
  |----------------------------------------------------------
  | Codes envoyés par email (mot de passe oublié, vérification) : clé du
  | HMAC qui protège les codes en base. Différente de APP_KEY.
  |----------------------------------------------------------
  */
  EMAIL_CODE_SECRET: Env.schema.secret(),

  /*
  |----------------------------------------------------------
  | Connexion avec Google (facultatif : sans ces variables, les routes
  | Google renvoient E_GOOGLE_DISABLED)
  |----------------------------------------------------------
  */
  GOOGLE_CLIENT_ID: Env.schema.string.optional(),
  GOOGLE_CLIENT_SECRET: Env.schema.secret.optional(),
  GOOGLE_CALLBACK_URL: Env.schema.string.optional({ format: 'url', tld: false }),

  /*
  |----------------------------------------------------------
  | Suivi des erreurs (facultatif) : sans SENTRY_DSN, rien n'est envoyé.
  | Jamais le contenu des requêtes (app/services/error_tracking.ts).
  |----------------------------------------------------------
  */
  SENTRY_DSN: Env.schema.string.optional({ format: 'url', tld: false }),
  // Version déployée (le commit), posée par deploy/scripts/deploy.sh
  SENTRY_RELEASE: Env.schema.string.optional(),
})

/**
 * Règles qui portent sur plusieurs variables (app/services/env_rules.ts)
 */
const problems = envProblems({
  NODE_ENV: env.get('NODE_ENV'),
  HOST: env.get('HOST'),
  APP_URL: env.get('APP_URL'),
  APP_KEY: env.get('APP_KEY').release(),
  EMAIL_CODE_SECRET: env.get('EMAIL_CODE_SECRET').release(),
  MAIL_MAILER: env.get('MAIL_MAILER'),
  BREVO_API_KEY: env.get('BREVO_API_KEY')?.release(),
  SESSION_DRIVER: env.get('SESSION_DRIVER'),
  LIMITER_STORE: env.get('LIMITER_STORE'),
  GOOGLE_CLIENT_ID: env.get('GOOGLE_CLIENT_ID'),
  GOOGLE_CLIENT_SECRET: env.get('GOOGLE_CLIENT_SECRET')?.release(),
  GOOGLE_CALLBACK_URL: env.get('GOOGLE_CALLBACK_URL'),
})
if (problems.length > 0) {
  throw new Error(`Configuration invalide (.env) :\n- ${problems.join('\n- ')}`)
}

export default env
