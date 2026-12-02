import { defineConfig } from '@adonisjs/auth'
import { sessionGuard, sessionUserProvider } from '@adonisjs/auth/session'
import type { InferAuthenticators, InferAuthEvents, Authenticators } from '@adonisjs/auth/types'

const authConfig = defineConfig({
  /**
   * Yekola utilise uniquement l'authentification par session (cookie).
   */
  default: 'web',

  guards: {
    web: sessionGuard({
      /**
       * « Se souvenir de moi » : reconnexion automatique pendant 30 jours
       * quand la session (7 jours) a expiré. Le token est renouvelé à
       * chaque utilisation et supprimé à la déconnexion.
       */
      useRememberMeTokens: true,
      rememberMeTokensAge: '30 days',

      provider: sessionUserProvider({
        model: () => import('#models/user'),
      }),
    }),
  },
})

export default authConfig

/**
 * Inferring types from the configured auth
 * guards.
 */
declare module '@adonisjs/auth/types' {
  export interface Authenticators extends InferAuthenticators<typeof authConfig> {}
}
declare module '@adonisjs/core/types' {
  interface EventsList extends InferAuthEvents<Authenticators> {}
}
