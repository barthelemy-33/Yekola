import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import { verifyCode } from '#services/email_codes'
import { sendEmailCode } from '#services/email_code_sender'
import { closeAllSessions } from '#services/sessions'
import { apiError } from '#services/i18n'
import { forgotPasswordEmailLimiter } from '#start/limiter'
import { forgotPasswordValidator, resetPasswordValidator } from '#validators/user'

export default class PasswordsController {
  /**
   * Demande d'un code à 6 chiffres par email.
   * Même réponse que l'email existe ou non : on ne révèle pas qui a un compte.
   */
  async forgot({ request, response, i18n }: HttpContext) {
    const { email } = await request.validateUsing(forgotPasswordValidator)
    await forgotPasswordEmailLimiter().consume(`forgot_email_${email}`)

    const user = await User.findBy('email', email)
    if (user) {
      await sendEmailCode(user, 'reset_password')
    }

    response.status(202)
    return { message: i18n.t('messages.passwordCodeSent') }
  }

  /**
   * Nouveau mot de passe avec le code reçu.
   * Même erreur pour un email inconnu, un code faux ou expiré.
   * Si c'est bon : mot de passe changé, email marqué vérifié, toutes les
   * sessions fermées (il faut se reconnecter partout, ici compris).
   */
  async reset({ request, response, auth, i18n }: HttpContext) {
    const { email, code, password } = await request.validateUsing(resetPasswordValidator)
    const invalid = apiError(i18n, 'E_INVALID_CODE', 'E_INVALID_CODE')

    const user = await User.findBy('email', email)
    if (!user) {
      return response.unprocessableEntity(invalid)
    }
    const valid = await verifyCode(user.id, 'reset_password', code)
    if (!valid) {
      return response.unprocessableEntity(invalid)
    }

    await db.transaction(async (trx) => {
      user.password = password
      // Le code est arrivé dans la boîte mail : l'adresse est prouvée
      if (!user.emailVerifiedAt) {
        user.emailVerifiedAt = DateTime.now()
        // Email jamais prouvé jusqu'ici : un Google relié a pu l'être par
        // quelqu'un d'autre (email changé pour celui de la victime). Il est
        // retiré ; le vrai propriétaire pourra relier le sien.
        await trx.from('user_identities').where('user_id', user.id).delete()
      }
      await closeAllSessions(trx, user)
    })

    if (auth.isAuthenticated) {
      await auth.use('web').logout()
    }

    return { message: i18n.t('messages.passwordChanged') }
  }
}
