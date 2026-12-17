import * as Sentry from '@sentry/node'
import type { ErrorEvent, NodeOptions } from '@sentry/node'

/**
 * Suivi des erreurs avec Sentry (côté api seulement), actif uniquement si
 * SENTRY_DSN est rempli (start/sentry.ts).
 *
 * Règle : Sentry ne reçoit jamais le contenu des requêtes ni de données
 * personnelles. Deux protections :
 * 1. à la source, `dataCollection` coupe tout (utilisateur, cookies,
 *    en-têtes, corps, paramètres d'URL, requêtes SQL, variables), sans
 *    intégrations automatiques ni fil d'Ariane ;
 * 2. avant l'envoi, `scrubEvent` retire ce qui resterait et nettoie le texte
 *    des erreurs (un email ou une valeur dans une erreur SQL, par exemple).
 * Seuls partent : le type d'erreur, son message nettoyé, la pile d'appels
 * (fichiers et lignes de notre code), la méthode et le modèle de route
 * (« PUT /api/account/avatar »), l'environnement et la version.
 */

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g
const IPV4 = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g
// Abrégée (« :: ») ou complète (au moins 5 groupes) : une heure 12:30:45 reste intacte
const IPV6 =
  /(?:[0-9a-f]{1,4}(?::[0-9a-f]{1,4}){0,6})?::(?:[0-9a-f]{1,4}(?::[0-9a-f]{1,4}){0,6})?(?:\.\d{1,3}){0,3}|\b(?:[0-9a-f]{1,4}:){4,7}[0-9a-f]{1,4}\b/gi
// Valeurs entre guillemets ou apostrophes (erreurs SQL, validation…)
const QUOTED_SINGLE = /'[^'\n]*'/g
const QUOTED_DOUBLE_VALUE = /: "[^"\n]*"/g
// PostgreSQL : « Key (email)=(awa@exemple.com) already exists »
const PG_KEY_VALUE = /\(([^()]*)\)=\(([^()]*)\)/g
// Jetons, clés, empreintes : longues suites de lettres et chiffres
const TOKEN = /\b[A-Za-z0-9_-]{24,}\b/g
// Codes envoyés par email (6 chiffres) et autres nombres longs
const LONG_NUMBER = /\b\d{6,}\b/g

/** Nettoie un texte d'erreur : plus d'email, de valeur saisie, d'IP ni de jeton. */
export function scrubText(text: string): string {
  return text
    .replace(PG_KEY_VALUE, '($1)=([valeur])')
    .replace(EMAIL, '[email]')
    .replace(QUOTED_SINGLE, "'[valeur]'")
    .replace(QUOTED_DOUBLE_VALUE, ': "[valeur]"')
    .replace(IPV6, '[ip]')
    .replace(IPV4, '[ip]')
    .replace(TOKEN, '[jeton]')
    .replace(LONG_NUMBER, '[nombre]')
}

/**
 * Dernier filtre avant l'envoi : on garde seulement ce qui sert à corriger
 * le code, et on nettoie tous les textes.
 */
export function scrubEvent(event: ErrorEvent): ErrorEvent {
  const clean: ErrorEvent = {
    ...event,
    request: undefined,
    user: undefined,
    breadcrumbs: undefined,
    extra: undefined,
    server_name: undefined,
    contexts: undefined,
  }
  // Seulement la méthode et le modèle de route, posés par reportError
  if (event.tags) {
    clean.tags = {}
    for (const name of ['method', 'route', 'status']) {
      const value = event.tags[name]
      if (value !== undefined) {
        clean.tags[name] = value
      }
    }
  }
  if (event.message) {
    clean.message = scrubText(event.message)
  }
  if (event.logentry) {
    clean.logentry = { message: scrubText(event.logentry.message ?? '') }
  }
  if (event.exception?.values) {
    const values = []
    for (const value of event.exception.values) {
      let text = value.value
      if (text !== undefined) {
        text = scrubText(text)
      }
      values.push({ ...value, value: text })
    }
    clean.exception = { ...event.exception, values }
  }
  return clean
}

export interface ErrorTrackingOptions {
  dsn: string
  environment: string
  release?: string
  /** Tests seulement : remplace l'envoi réseau. */
  transport?: NodeOptions['transport']
}

let enabled = false

/** Démarre Sentry (une fois). Sans DSN, rien n'est envoyé nulle part. */
export function initErrorTracking(options: ErrorTrackingOptions) {
  const settings: NodeOptions = {
    dsn: options.dsn,
    environment: options.environment,
    release: options.release,
    // Aucune intégration automatique : on envoie seulement les erreurs 500
    defaultIntegrations: false,
    integrations: [],
    enableRuntimeChannelInjection: false,
    enableOpenTelemetrySetup: false,
    tracesSampleRate: 0,
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      databaseQueryData: false,
      stackFrameVariables: false,
      frameContextLines: 0,
    },
    maxValueLength: 500,
    beforeBreadcrumb: () => null,
    beforeSend: (event) => scrubEvent(event),
  }
  if (options.transport) {
    settings.transport = options.transport
  }
  Sentry.init(settings)
  enabled = true
}

/** Requête en cours : méthode et modèle de route seulement. */
export interface ErrorPlace {
  method: string
  route?: string
}

/**
 * Envoie une erreur serveur (500) à Sentry, si le suivi est actif. Les
 * erreurs attendues (400, 401, 403, 404, 422, 429…) ne partent pas.
 */
export function reportError(error: unknown, status: number, place: ErrorPlace) {
  if (!enabled || status < 500) {
    return
  }
  Sentry.withScope((scope) => {
    scope.setTag('method', place.method)
    scope.setTag('status', String(status))
    if (place.route) {
      scope.setTag('route', place.route)
    }
    Sentry.captureException(error)
  })
}

/** Attend que les erreurs en cours soient envoyées (tests, arrêt du serveur). */
export async function flushErrorTracking(timeout = 2000) {
  if (!enabled) {
    return true
  }
  return Sentry.flush(timeout)
}

/** Tests seulement : arrête Sentry. */
export async function closeErrorTracking() {
  if (!enabled) {
    return
  }
  await Sentry.close(2000)
  enabled = false
}
