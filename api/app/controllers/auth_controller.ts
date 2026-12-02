import User from '#models/user'
import { loginValidator, signupValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import UserTransformer from '#transformers/user_transformer'

export default class AuthController {
  /**
   * Inscription : crée le compte puis ouvre la session.
   */
  async signup({ request, auth, response, serialize }: HttpContext) {
    const { fullName, email, password } = await request.validateUsing(signupValidator)

    const user = await User.create({ fullName, email, password })
    await auth.use('web').login(user)

    response.status(201)
    return serialize(UserTransformer.transform(user))
  }

  /**
   * Connexion : vérifie l'email et le mot de passe puis ouvre la session.
   */
  async login({ request, auth, serialize }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)

    const user = await User.verifyCredentials(email, password)
    await auth.use('web').login(user)

    return serialize(UserTransformer.transform(user))
  }

  /**
   * Déconnexion : ferme la session.
   */
  async logout({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.noContent()
  }

  /**
   * Utilisateur connecté.
   */
  async me({ auth, serialize }: HttpContext) {
    return serialize(UserTransformer.transform(auth.getUserOrFail()))
  }
}
