import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { apiError } from '#services/i18n'

/** En-tête envoyé par le front : la version de l'API qu'il sait utiliser. */
export const CLIENT_VERSION_HEADER = 'x-yekola-client'

/**
 * Plus ancienne version du front encore acceptée. Les téléphones gardent
 * l'app installée (PWA) : un changement d'API reste compatible avec
 * l'ancien front pendant un temps (voir CLAUDE.md). On monte ce nombre
 * seulement quand l'ancien front ne peut vraiment plus marcher ; il reçoit
 * alors 426 E_CLIENT_OUTDATED et affiche « Nouvelle version disponible ».
 */
export const MIN_CLIENT_VERSION = 1

/**
 * Refuse un front trop ancien. Sans l'en-tête (outils, tests, lien ouvert
 * dans le navigateur comme le retour de Google), la requête passe.
 */
export default class ClientVersionMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const header = ctx.request.header(CLIENT_VERSION_HEADER)
    if (header !== undefined) {
      const version = Number(header)
      if (!Number.isInteger(version) || version < MIN_CLIENT_VERSION) {
        return ctx.response
          .status(426)
          .send(apiError(ctx.i18n, 'E_CLIENT_OUTDATED', 'E_CLIENT_OUTDATED'))
      }
    }
    return next()
  }
}
