import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { checkSession } from '#services/sessions'
import { touchGuest } from '#services/guests'

/**
 * Vérifie, sans bloquer la requête, si l'utilisateur est connecté.
 * Une session fermée entre-temps (mot de passe changé sur un autre
 * appareil…) est déconnectée : la requête continue alors comme un visiteur.
 * Pour un invité, on note aussi sa dernière activité (suppression après
 * 30 jours d'inactivité).
 */
export default class SilentAuthMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    await ctx.auth.check()

    const user = ctx.auth.user
    if (user && !checkSession(ctx, user)) {
      await ctx.auth.use('web').logout()
    } else if (user) {
      // Invité : dernière activité (au plus une écriture par heure)
      await touchGuest(user)
    }

    return next()
  }
}
