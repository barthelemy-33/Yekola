/**
 * Règles de configuration qui dépendent de plusieurs variables à la fois
 * (start/env.ts ne valide qu'une variable à la fois). Le serveur refuse de
 * démarrer si l'une d'elles n'est pas respectée.
 */
export type EnvValues = {
  NODE_ENV: string
  HOST: string
  APP_URL: string
  APP_KEY: string
  EMAIL_CODE_SECRET: string
  MAIL_MAILER: string
  BREVO_API_KEY?: string
  SESSION_DRIVER: string
  LIMITER_STORE: string
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  GOOGLE_CALLBACK_URL?: string
}

/** Adresses d'écoute locales : en production, seul Caddy parle à l'api. */
const LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost', '::1'])

/** Chemin du retour de Google (start/routes.ts). */
export const GOOGLE_CALLBACK_PATH = '/api/auth/google/callback'

/** Adresse lue sans planter (une valeur fausse donne null). */
function parseUrl(value: string): URL | null {
  try {
    return new URL(value)
  } catch {
    return null
  }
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

  if (values.APP_KEY === values.EMAIL_CODE_SECRET) {
    problems.push('APP_KEY et EMAIL_CODE_SECRET doivent être différentes')
  }

  if (values.NODE_ENV === 'production') {
    productionProblems(values, problems)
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

/**
 * Règles propres à la production (docs/deploiement.md, « Vérifications ») :
 * HTTPS partout (le cookie de session n'est envoyé qu'en HTTPS), api
 * joignable seulement par Caddy, vrais emails, et retour de Google sur le
 * vrai domaine.
 */
function productionProblems(values: EnvValues, problems: string[]) {
  const app = parseUrl(values.APP_URL)
  if (!app || app.protocol !== 'https:') {
    problems.push('en production, APP_URL doit commencer par https://')
  }
  if (!LOCAL_HOSTS.has(values.HOST)) {
    problems.push('en production, HOST doit valoir 127.0.0.1 (l’api ne parle qu’à Caddy)')
  }
  if (values.MAIL_MAILER !== 'brevo') {
    problems.push('en production, MAIL_MAILER doit valoir brevo')
  }
  if (values.GOOGLE_CLIENT_ID && app) {
    let callback = `${app.origin}${GOOGLE_CALLBACK_PATH}`
    if (values.GOOGLE_CALLBACK_URL) {
      callback = values.GOOGLE_CALLBACK_URL
    }
    const parsed = parseUrl(callback)
    if (!parsed || parsed.origin !== app.origin || parsed.pathname !== GOOGLE_CALLBACK_PATH) {
      problems.push(
        `en production, GOOGLE_CALLBACK_URL doit valoir ${app.origin}${GOOGLE_CALLBACK_PATH}`
      )
    }
  }
}
