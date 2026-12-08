import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

/**
 * Réponses qui ne doivent jamais rester en cache (navigateur, proxy) :
 * compte, connexion, admin, token CSRF. Utile sur les ordinateurs partagés
 * (cybercafés). Les leçons restent cachables pour le futur mode hors ligne.
 */
const NO_STORE_PREFIXES = ['/api/auth/', '/api/account/', '/api/admin/', '/api/csrf-token']

/**
 * En-têtes de sécurité que Shield n'ajoute pas (Shield gère déjà CSP,
 * X-Frame-Options, HSTS et nosniff : voir config/shield.ts).
 */
export default class SecurityHeadersMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    ctx.response.header('Referrer-Policy', 'no-referrer')

    const url = ctx.request.url()
    for (const prefix of NO_STORE_PREFIXES) {
      if (url.startsWith(prefix)) {
        ctx.response.header('Cache-Control', 'no-store')
        break
      }
    }

    return next()
  }
}
