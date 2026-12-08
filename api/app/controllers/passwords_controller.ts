import db from '@adonisjs/lucid/services/db'
import mail from '@adonisjs/mail/services/main'
import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import EmailCodeNotification from '#mails/email_code_notification'
import { issueCode, verifyCode } from '#services/email_codes'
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
      const code = await issueCode(user.id, 'reset_password')
      // File en mémoire : la réponse part sans attendre le serveur d'emails
      await mail.sendLater(new EmailCodeNotification(user, 'reset_password', code))
    }

    response.status(202)
    return { message: i18n.t('messages.passwordCodeSent') }
  }

  /**
   * Nouveau mot de passe avec le code reçu.
   * Même erreur pour un email inconnu, un code faux ou expiré.
   * Si c'est bon : mot de passe changé, toutes les sessions fermées
   * (il faut se reconnecter partout, ici compris).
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
      await closeAllSessions(trx, user)
    })

    if (auth.isAuthenticated) {
      await auth.use('web').logout()
    }

    return { message: i18n.t('messages.passwordChanged') }
  }
}
