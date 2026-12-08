import User from '#models/user'
import { loginValidator, signupValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import UserTransformer from '#transformers/user_transformer'
import { loadAccount } from '#services/account'
import { loginFailuresLimiter } from '#start/limiter'
import { startSession } from '#services/sessions'
import { sendEmailCode } from '#services/email_code_sender'

export default class AuthController {
  /**
   * Inscription : crée le compte, ouvre la session et envoie le code de
   * vérification de l'email.
   */
  async signup(ctx: HttpContext) {
    const { request, response, serialize } = ctx
    const { fullName, email, password, rememberMe, locale } =
      await request.validateUsing(signupValidator)

    // Le rôle n'est jamais lu depuis la requête : la base met 'user' par défaut.
    const user = await User.create({ fullName, email, password, locale: locale ?? 'fr' })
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
   */
  async login(ctx: HttpContext) {
    const { request, serialize } = ctx
    const { email, password, rememberMe } = await request.validateUsing(loginValidator)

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
