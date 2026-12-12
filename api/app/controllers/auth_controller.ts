import User from '#models/user'
import { loginValidator, signupValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import UserTransformer from '#transformers/user_transformer'
import { loadAccount } from '#services/account'
import { loginFailuresLimiter } from '#start/limiter'
import { startSession } from '#services/sessions'
import { sendEmailCode } from '#services/email_code_sender'
import { convertGuest, mergeGuestInto } from '#services/guests'
import db from '@adonisjs/lucid/services/db'
import { DEFAULT_TIMEZONE } from '#services/streaks'
import { applyTimezone } from '#services/timezones'

const UNIQUE_VIOLATION = '23505'

export default class AuthController {
  /**
   * Inscription : crée le compte, ouvre la session et envoie le code de
   * vérification de l'email.
   *
   * Depuis une session invité : l'invité devient ce compte (même ligne) et
   * garde son onboarding, ses cours et sa progression.
   */
  async signup(ctx: HttpContext) {
    const { request, response, serialize } = ctx
    const { fullName, email, password, rememberMe, locale, timezone } =
      await request.validateUsing(signupValidator)

    // Le rôle n'est jamais lu depuis la requête : la base met 'user' par défaut.
    let user: User | null = null
    try {
      const current = ctx.auth.user
      if (current && current.isGuest) {
        user = await convertGuest(current.id, {
          fullName,
          email,
          password,
          locale: locale ?? null,
          timezone,
        })
      }
      if (!user) {
        user = await User.create({
          fullName,
          email,
          password,
          locale: locale ?? 'fr',
          timezone: timezone ?? DEFAULT_TIMEZONE,
        })
      }
    } catch (error) {
      // Deux inscriptions simultanées avec le même email : la seconde bute
      // sur la contrainte d'unicité après la validation. On valide à nouveau :
      // l'email est maintenant pris, d'où la réponse 422 habituelle.
      if ((error as { code?: string }).code === UNIQUE_VIOLATION) {
        await request.validateUsing(signupValidator)
      }
      throw error
    }
    // Recharge les valeurs par défaut posées par la base (role…)
    await user.refresh()
    await startSession(ctx, user, rememberMe === true)
    // Code de vérification de l'email ; l'élève peut apprendre sans attendre
    await sendEmailCode(user, 'verify_email')

    response.status(201)
    return serialize(UserTransformer.transform(await loadAccount(user)))
  }

  /**
   * Connexion : vérifie l'email et le mot de passe puis ouvre la session.
   * Depuis une session invité : la progression de l'invité est fusionnée
   * dans le compte, puis l'invité est supprimé.
   */
  async login(ctx: HttpContext) {
    const { request, serialize } = ctx
    const { email, password, rememberMe, timezone } = await request.validateUsing(loginValidator)

    /**
     * Les échecs sont comptés (limites B et C de start/limiter.ts).
     * Si une limite est dépassée, on répond 429 sans vérifier le mot de passe.
     */
    const limits = loginFailuresLimiter(request.ip(), email)
    const [throttleError, user] = await limits.penalize(() => {
      return User.verifyCredentials(email, password)
    })
    if (throttleError) {
      throw throttleError
    }

    // Fuseau de l'appareil, avant la fusion : les leçons d'essai du jour
    // comptent dans le bon jour
    applyTimezone(user, timezone)
    if (user.$isDirty) {
      await user.save()
    }

    // Connexion depuis une session invité : sa progression rejoint le compte
    const current = ctx.auth.user
    if (current && current.isGuest) {
      await db.transaction((trx) => mergeGuestInto(trx, current.id, user.id))
      await user.refresh()
    }

    await startSession(ctx, user, rememberMe === true)

    return serialize(UserTransformer.transform(await loadAccount(user)))
  }

  /**
   * Déconnexion : ferme la session et supprime le token « se souvenir de moi ».
   */
  async logout({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.noContent()
  }

  /**
   * Utilisateur connecté.
   */
  async me({ auth, serialize }: HttpContext) {
    return serialize(UserTransformer.transform(await loadAccount(auth.getUserOrFail())))
  }
}
