/**
 * Règles de configuration qui dépendent de plusieurs variables à la fois
 * (start/env.ts ne valide qu'une variable à la fois). Le serveur refuse de
 * démarrer si l'une d'elles n'est pas respectée.
 */
export type EnvValues = {
  NODE_ENV: string
  APP_KEY: string
  EMAIL_CODE_SECRET: string
  MAIL_MAILER: string
  BREVO_API_KEY?: string
  SESSION_DRIVER: string
  LIMITER_STORE: string
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
}

export const MIN_SECRET_LENGTH = 32

export function envProblems(values: EnvValues) {
  const problems: string[] = []

  for (const name of ['APP_KEY', 'EMAIL_CODE_SECRET'] as const) {
    if (values[name].length < MIN_SECRET_LENGTH) {
      problems.push(`${name} doit contenir au moins ${MIN_SECRET_LENGTH} caractères`)
    }
  }

  if (values.MAIL_MAILER === 'brevo' && !values.BREVO_API_KEY) {
    problems.push('MAIL_MAILER=brevo demande BREVO_API_KEY')
  }

  if (Boolean(values.GOOGLE_CLIENT_ID) !== Boolean(values.GOOGLE_CLIENT_SECRET)) {
    problems.push('GOOGLE_CLIENT_ID et GOOGLE_CLIENT_SECRET vont ensemble')
  }

  if (values.NODE_ENV === 'production') {
    // En mémoire, sessions et limites sont perdues à chaque redémarrage
    if (values.SESSION_DRIVER !== 'database') {
      problems.push('en production, SESSION_DRIVER doit valoir database')
    }
    if (values.LIMITER_STORE !== 'database') {
      problems.push('en production, LIMITER_STORE doit valoir database')
    }
  }

  return problems
}
