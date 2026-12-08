import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { checkSession } from '#services/sessions'

/**
 * Vérifie, sans bloquer la requête, si l'utilisateur est connecté.
 * Une session fermée entre-temps (mot de passe changé sur un autre
 * appareil…) est déconnectée : la requête continue alors comme un visiteur.
 */
export default class SilentAuthMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    await ctx.auth.check()

    const user = ctx.auth.user
    if (user && !checkSession(ctx, user)) {
      await ctx.auth.use('web').logout()
    }

    return next()
  }
}
