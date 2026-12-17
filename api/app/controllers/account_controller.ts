import db from '@adonisjs/lucid/services/db'
import mail from '@adonisjs/mail/services/main'
import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import AccountNotice from '#mails/account_notice'
import UserTransformer from '#transformers/user_transformer'
import { loadAccount } from '#services/account'
import { applyTimezone } from '#services/timezones'
import { verifyCode, type CodePurpose } from '#services/email_codes'
import { sendEmailCode } from '#services/email_code_sender'
import { apiError } from '#services/i18n'
import { closeAllSessions, keepCurrentSession } from '#services/sessions'
import { accountPasswordLimiter } from '#start/limiter'
import {
  changeEmailValidator,
  changePasswordValidator,
  confirmationCodeValidator,
  deleteAccountValidator,
  localeValidator,
  avatarValidator,
  profileValidator,
} from '#validators/user'

class WrongPassword extends Error {}

/**
 * Masque une adresse pour l'email de prévention : a***@exemple.com
 */
function maskEmail(address: string) {
  const [local, domain] = address.split('@')
  return `${local.slice(0, 1)}***@${domain}`
}

/**
 * Vérifie le mot de passe actuel. Chaque mot de passe faux compte : au
 * 5e, le compte est bloqué 15 minutes pour ces actions (429).
 */
async function passwordIsRight(user: User, password: string) {
  try {
    const [throttleError] = await accountPasswordLimiter().penalize(
      `account_password_${user.id}`,
      async () => {
        if (!(await user.verifyPassword(password))) {
          throw new WrongPassword()
        }
        return true
      }
    )
    if (throttleError) {
      throw throttleError
    }
    return true
  } catch (error) {
    if (error instanceof WrongPassword) {
      return false
    }
    throw error
  }
}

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

  /**
   * Nom, objectif quotidien, objectif de série et fuseau horaire (ignoré
   * s'il a déjà changé depuis moins de 24 h).
   */
  async updateProfile({ auth, request, serialize }: HttpContext) {
    const { fullName, dailyMinutes, streakGoal, timezone } =
      await request.validateUsing(profileValidator)
    const user = auth.getUserOrFail()

    if (fullName !== undefined) {
      user.fullName = fullName
    }
    if (dailyMinutes !== undefined) {
      user.onboardingDailyMinutes = dailyMinutes
    }
    if (streakGoal !== undefined) {
      user.streakGoal = streakGoal
    }
    applyTimezone(user, timezone)
    await user.save()

    return serialize(UserTransformer.transform(await loadAccount(user)))
  }

  /**
   * Avatar : un numéro par couche, vérifiés ici (app/types/avatar.ts) ; null
   * revient à l'initiale. Vrais comptes seulement (groupe `account`).
   */
  async updateAvatar({ auth, request, serialize }: HttpContext) {
    const { avatar } = await request.validateUsing(avatarValidator)
    const user = auth.getUserOrFail()

    user.avatar = avatar
    await user.save()

    return serialize(UserTransformer.transform(await loadAccount(user)))
  }

  /**
   * Code de confirmation pour un compte sans mot de passe (Google), envoyé
   * à l'email actuel du compte.
   */
  async requestConfirmationCode({ auth, request, response, i18n }: HttpContext) {
    const { action } = await request.validateUsing(confirmationCodeValidator)
    const user = auth.getUserOrFail()
    if (user.hasPassword) {
      return response.unprocessableEntity(apiError(i18n, 'E_USE_PASSWORD', 'E_USE_PASSWORD'))
    }

    await sendEmailCode(user, action)
    return { message: i18n.t('messages.confirmationCodeSent', { email: user.email }) }
  }

  /**
   * Changement d'email, immédiat :
   * - nouvel email non vérifié, code de vérification envoyé à la nouvelle
   *   adresse, anciens codes invalidés ;
   * - autres sessions fermées (l'appareil courant reste connecté) ;
   * - email de prévention à l'ancienne adresse.
   */
  async updateEmail(ctx: HttpContext) {
    const { auth, request, response, i18n, serialize } = ctx
    const { email, password, code } = await request.validateUsing(changeEmailValidator)
    const user = auth.getUserOrFail()

    if (email === user.email) {
      return serialize(UserTransformer.transform(await loadAccount(user)))
    }
    const emailTaken = () =>
      response.unprocessableEntity({
        errors: [
          {
            field: 'email',
            rule: 'database.unique',
            message: i18n.t('validator.shared.messages.email.database.unique'),
          },
        ],
      })
    const taken = await User.query().where('email', email).whereNot('id', user.id).first()
    if (taken) {
      return emailTaken()
    }

    const problem = await this.#confirm(user, 'change_email', password, code)
    if (problem) {
      return response.unprocessableEntity(apiError(i18n, problem, problem))
    }

    const oldEmail = user.accountEmail
    try {
      await db.transaction(async (trx) => {
        user.useTransaction(trx)
        user.email = email
        user.emailVerifiedAt = null
        await user.save()
        await trx.from('email_codes').where('user_id', user.id).delete()
        await closeAllSessions(trx, user)
      })
    } catch (error) {
      // Quelqu'un a pris cet email au même moment
      if ((error as { code?: string }).code === '23505') {
        await user.refresh()
        return emailTaken()
      }
      throw error
    }

    await keepCurrentSession(ctx, user)
    await sendEmailCode(user, 'verify_email')
    await mail.sendLater(
      new AccountNotice(oldEmail, user.locale, user.fullName ?? '', 'email_changed', {
        newEmail: maskEmail(email),
      })
    )

    return serialize(UserTransformer.transform(await loadAccount(user)))
  }

  /**
   * Changement de mot de passe (le compte en a déjà un : sinon, il en crée
   * un avec le code à 6 chiffres). Autres sessions fermées, appareil courant
   * gardé, email de prévention.
   */
  async updatePassword(ctx: HttpContext) {
    const { auth, request, response, i18n } = ctx
    const { currentPassword, password } = await request.validateUsing(changePasswordValidator)
    const user = auth.getUserOrFail()

    if (!user.hasPassword) {
      return response.unprocessableEntity(apiError(i18n, 'E_NO_PASSWORD', 'E_NO_PASSWORD'))
    }
    const problem = await this.#confirm(user, null, currentPassword, undefined)
    if (problem) {
      return response.unprocessableEntity(apiError(i18n, problem, problem))
    }

    await db.transaction(async (trx) => {
      user.useTransaction(trx)
      user.password = password
      await closeAllSessions(trx, user)
    })

    await keepCurrentSession(ctx, user)
    await mail.sendLater(
      new AccountNotice(user.accountEmail, user.locale, user.fullName ?? '', 'password_changed')
    )

    return { message: i18n.t('messages.passwordUpdated') }
  }

  /**
   * Suppression du compte et de toutes ses données (inscriptions,
   * progression, codes, identités Google, jetons : clés étrangères en
   * CASCADE). Refusée pour un admin (à la main en base).
   */
  async destroy({ auth, request, response, i18n }: HttpContext) {
    const { password, code } = await request.validateUsing(deleteAccountValidator)
    const user = auth.getUserOrFail()

    if (user.isAdmin) {
      return response.forbidden(apiError(i18n, 'E_ADMIN_ACCOUNT', 'E_ADMIN_ACCOUNT'))
    }
    const problem = await this.#confirm(user, 'delete_account', password, code)
    if (problem) {
      return response.unprocessableEntity(apiError(i18n, problem, problem))
    }

    const { locale, fullName } = user
    const email = user.accountEmail
    await auth.use('web').logout()
    await user.delete()
    await mail.sendLater(new AccountNotice(email, locale, fullName ?? '', 'account_deleted'))

    return { message: i18n.t('messages.accountDeleted') }
  }

  /**
   * Confirmation d'une action sensible. Renvoie un code d'erreur, ou null.
   * - compte avec mot de passe : le mot de passe ;
   * - compte sans mot de passe : le code reçu par email pour cette action.
   */
  async #confirm(
    user: User,
    purpose: CodePurpose | null,
    password: string | undefined,
    code: string | undefined
  ) {
    if (user.hasPassword) {
      if (!password) {
        return 'E_WRONG_PASSWORD'
      }
      if (!(await passwordIsRight(user, password))) {
        return 'E_WRONG_PASSWORD'
      }
      return null
    }
    if (!code || !purpose) {
      return 'E_INVALID_CODE'
    }
    if (!(await verifyCode(user.id, purpose, code))) {
      return 'E_INVALID_CODE'
    }
    return null
  }
}
