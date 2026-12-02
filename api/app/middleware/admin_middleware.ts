import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

/**
 * Réserve une route aux administrateurs.
 * À placer APRÈS le middleware `auth` : un visiteur non connecté reçoit
 * 401 (auth), un utilisateur connecté non admin reçoit 403 (ici).
 */
export default class AdminMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const user = ctx.auth.getUserOrFail()

    if (!user.isAdmin) {
      return ctx.response.forbidden({
        errors: [{ message: 'Access reserved to administrators', code: 'E_FORBIDDEN' }],
      })
    }

    return next()
  }
}
