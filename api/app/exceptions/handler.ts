import app from '@adonisjs/core/services/app'
import { errors as shieldErrors } from '@adonisjs/shield'
import { errors as limiterErrors } from '@adonisjs/limiter'
import { errors as authErrors } from '@adonisjs/auth'
import { SandboxBusyError } from '#services/exercises/js_sandbox'
import { apiError, i18nFor } from '#services/i18n'
import { reportError } from '#services/error_tracking'
import { type HttpContext, ExceptionHandler } from '@adonisjs/core/http'

/** Code HTTP d'une erreur : 500 si elle n'en porte pas (erreur inattendue). */
export function statusOf(error: unknown): number {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = (error as { status: unknown }).status
    if (typeof status === 'number') {
      return status
    }
  }
  return 500
}

export default class HttpExceptionHandler extends ExceptionHandler {
  /**
   * In debug mode, the exception handler will display verbose errors
   * with pretty printed stack traces.
   */
  protected debug = !app.inProduction

  /**
   * The method is used for handling errors and returning
   * response to the client
   */
  async handle(error: unknown, ctx: HttpContext) {
    /**
     * Par défaut, Shield redirige quand le token CSRF est invalide
     * (comportement prévu pour les formulaires HTML). Notre front React
     * attend une erreur JSON : on renvoie donc un 403.
     */
    if (error instanceof shieldErrors.E_BAD_CSRF_TOKEN) {
      return ctx.response.status(403).send(apiError(i18nFor(ctx), error.code, 'E_BAD_CSRF_TOKEN'))
    }

    /**
     * Mauvais email ou mot de passe : 400 avec un code stable, pour que
     * l'écran de connexion affiche un message clair (le message est traduit).
     */
    if (error instanceof authErrors.E_INVALID_CREDENTIALS) {
      return ctx.response
        .status(400)
        .send(apiError(i18nFor(ctx), 'E_INVALID_CREDENTIALS', 'E_INVALID_CREDENTIALS'))
    }

    /**
     * Pas connecté : 401 avec un code stable (le front renvoie vers la connexion).
     */
    if (error instanceof authErrors.E_UNAUTHORIZED_ACCESS) {
      return ctx.response
        .status(401)
        .send(apiError(i18nFor(ctx), 'E_UNAUTHORIZED_ACCESS', 'E_UNAUTHORIZED_ACCESS'))
    }

    /**
     * Trop de requêtes : 429 en JSON, au même format que nos autres erreurs.
     * retryAfter (en secondes) permet au front d'afficher « Réessaie dans… ».
     *
     * Seul Retry-After est envoyé : les en-têtes X-RateLimit-* sont déjà posés
     * par le middleware de la limite par IP et décrivent cette limite-là.
     */
    if (error instanceof limiterErrors.E_TOO_MANY_REQUESTS) {
      ctx.response.header('Retry-After', error.response.availableIn)
      const seconds = error.response.availableIn
      const body = apiError(i18nFor(ctx), error.code, 'E_TOO_MANY_REQUESTS', { seconds })
      return ctx.response.status(429).send({
        errors: [{ ...body.errors[0], retryAfter: seconds }],
      })
    }

    /**
     * Trop d'exécutions de code en attente : 503, l'élève peut réessayer.
     */
    if (error instanceof SandboxBusyError) {
      ctx.response.header('Retry-After', 5)
      return ctx.response.status(503).send(apiError(i18nFor(ctx), error.code, 'E_BUSY'))
    }

    // Les erreurs d'AdonisJS (identifiants invalides, non connecté…) lisent
    // ctx.i18n pour traduire leur message : on le pose s'il manque encore.
    if (!(ctx as Partial<HttpContext>).i18n) {
      ctx.i18n = i18nFor(ctx)
    }
    return super.handle(error, ctx)
  }

  /**
   * The method is used to report error to the logging service or
   * the a third party error monitoring service.
   *
   * @note You should not attempt to send a response from this method.
   */
  async report(error: unknown, ctx: HttpContext) {
    // Erreurs serveur seulement, sans le contenu de la requête (Sentry)
    reportError(error, statusOf(error), {
      method: ctx.request.method(),
      route: ctx.route?.pattern,
    })
    return super.report(error, ctx)
  }
}
