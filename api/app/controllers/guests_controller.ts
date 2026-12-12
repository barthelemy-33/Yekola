import type { HttpContext } from '@adonisjs/core/http'
import { apiError } from '#services/i18n'
import { loadAccount } from '#services/account'
import { createGuest } from '#services/guests'
import { startSession } from '#services/sessions'
import { guestValidator } from '#validators/guest'
import UserTransformer from '#transformers/user_transformer'

export default class GuestsController {
  /**
   * « Continuer sur le navigateur » : crée un compte invité et ouvre sa
   * session (« se souvenir de moi » : l'invité garde sa progression sur cet
   * appareil). Limites par IP sur la route.
   *
   * - session invité déjà ouverte (double toucher) : 200, le même invité ;
   * - vrai compte connecté : 409 E_ALREADY_LOGGED_IN.
   */
  async store(ctx: HttpContext) {
    const { auth, request, response, serialize, i18n } = ctx
    const { locale, timezone } = await request.validateUsing(guestValidator)

    const current = auth.user
    if (current && current.isGuest) {
      return serialize(UserTransformer.transform(await loadAccount(current)))
    }
    if (current) {
      return response.conflict(apiError(i18n, 'E_ALREADY_LOGGED_IN', 'E_ALREADY_LOGGED_IN'))
    }

    const guest = await createGuest(locale ?? 'fr', timezone)
    await startSession(ctx, guest, true)
    response.status(201)
    return serialize(UserTransformer.transform(await loadAccount(guest)))
  }
}
