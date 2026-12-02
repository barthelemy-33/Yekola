import type { HttpContext } from '@adonisjs/core/http'

export default class CsrfController {
  /**
   * Renvoie le token CSRF de la session en cours.
   * Le front l'envoie ensuite dans l'en-tête X-CSRF-TOKEN.
   */
  async show({ request }: HttpContext) {
    return { token: request.csrfToken }
  }
}
