import { DateTime } from 'luxon'
import type { HttpContext } from '@adonisjs/core/http'
import UserTransformer from '#transformers/user_transformer'
import { loadAccount } from '#services/account'
import { verifyCode } from '#services/email_codes'
import { sendEmailCode } from '#services/email_code_sender'
import { apiError } from '#services/i18n'
import { verifyEmailValidator } from '#validators/user'

/**
 * Vérification de l'email du compte connecté, par code à 6 chiffres.
 * Le premier code part à l'inscription.
 */
export default class EmailVerificationsController {
  /**
   * Renvoie un nouveau code (il remplace le précédent).
   * Rien ne part si l'email est déjà vérifié.
   */
  async send({ auth, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    if (user.emailVerified) {
      return { message: i18n.t('messages.emailAlreadyVerified') }
    }

    await sendEmailCode(user, 'verify_email')
    return { message: i18n.t('messages.emailCodeSent', { email: user.email }) }
  }

  /**
   * Vérifie le code reçu par email.
   */
  async verify({ auth, request, response, i18n, serialize }: HttpContext) {
    const { code } = await request.validateUsing(verifyEmailValidator)
    const user = auth.getUserOrFail()
    if (user.emailVerified) {
      return serialize(UserTransformer.transform(await loadAccount(user)))
    }

    const valid = await verifyCode(user.id, 'verify_email', code)
    if (!valid) {
      return response.unprocessableEntity(apiError(i18n, 'E_INVALID_CODE', 'E_INVALID_CODE'))
    }

    user.emailVerifiedAt = DateTime.now()
    await user.save()
    return serialize(UserTransformer.transform(await loadAccount(user)))
  }
}
