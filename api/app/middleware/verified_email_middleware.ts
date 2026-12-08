import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { apiError } from '#services/i18n'

/**
 * Réserve une route aux comptes dont l'email est vérifié (relier Google,
 * plus tard le paiement). À placer APRÈS le middleware `auth`.
 */
export default class VerifiedEmailMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const user = ctx.auth.getUserOrFail()

    if (!user.emailVerified) {
      return ctx.response.forbidden(
        apiError(ctx.i18n, 'E_EMAIL_NOT_VERIFIED', 'E_EMAIL_NOT_VERIFIED')
      )
    }

    return next()
  }
}
