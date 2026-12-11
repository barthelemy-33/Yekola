import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import type { Authenticators } from '@adonisjs/auth/types'
import { apiError, i18nFor } from '#services/i18n'

/**
 * Réserve une route aux utilisateurs connectés (401 sinon).
 *
 * Comptes invités (parcours d'entrée) : refusés par défaut, avec
 * `403 E_ACCOUNT_REQUIRED` (le front propose alors de créer un profil).
 * Une route les accepte seulement si on le dit : `middleware.auth({ guests: true })`.
 * Ainsi, une route ajoutée plus tard est fermée aux invités sans y penser.
 */
export default class AuthMiddleware {
  async handle(
    ctx: HttpContext,
    next: NextFn,
    options: {
      guards?: (keyof Authenticators)[]
      guests?: boolean
    } = {}
  ) {
    await ctx.auth.authenticateUsing(options.guards)
    const user = ctx.auth.getUserOrFail()
    if (user.isGuest && options.guests !== true) {
      return ctx.response.forbidden(
        apiError(i18nFor(ctx), 'E_ACCOUNT_REQUIRED', 'E_ACCOUNT_REQUIRED')
      )
    }
    return next()
  }
}
