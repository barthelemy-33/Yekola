import type { HttpContext } from '@adonisjs/core/http'
import { localeValidator } from '#validators/user'
import UserTransformer from '#transformers/user_transformer'
import { loadAccount } from '#services/account'

export default class AccountController {
  /**
   * Change la langue de l'utilisateur : elle pilote l'interface ET le
   * catalogue. Les cours de l'autre langue sont cachés, mais l'inscription
   * et la progression restent en base.
   */
  async updateLocale({ auth, request, serialize }: HttpContext) {
    const { locale } = await request.validateUsing(localeValidator)
    const user = auth.getUserOrFail()

    user.locale = locale
    await user.save()

    return serialize(UserTransformer.transform(await loadAccount(user)))
  }
}
