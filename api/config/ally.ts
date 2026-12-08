import env from '#start/env'
import { defineConfig, services } from '@adonisjs/ally'

/**
 * Connexion avec Google. Un seul domaine : le front à la racine, l'API sous
 * /api. Le retour de Google passe donc par le front (proxy Vite en
 * développement, reverse proxy en production) :
 * https://<domaine>/api/auth/google/callback
 */
const allyConfig = defineConfig({
  google: services.google({
    clientId: env.get('GOOGLE_CLIENT_ID') ?? '',
    clientSecret: env.get('GOOGLE_CLIENT_SECRET')?.release() ?? '',
    callbackUrl: env.get('GOOGLE_CALLBACK_URL') ?? `${env.get('APP_URL')}/api/auth/google/callback`,
    scopes: ['openid', 'userinfo.email', 'userinfo.profile'],
    // Laisse choisir le compte Google (ordinateurs partagés)
    prompt: 'select_account',
  }),
})

export default allyConfig

declare module '@adonisjs/ally/types' {
  interface SocialProviders extends InferSocialProviders<typeof allyConfig> {}
}
