/*
|--------------------------------------------------------------------------
| Limites de requêtes (rate limiting)
|--------------------------------------------------------------------------
|
| Toutes les limites de Yekola sont définies ici.
|
| ⚠️ Production : request.ip() ne renvoie la vraie IP que si AdonisJS fait
| confiance au proxy (Nginx…). Par défaut, seul 127.0.0.1 est de confiance.
| Si le proxy est sur une autre machine, régler `trustProxy` dans
| config/app.ts, sinon tous les utilisateurs partageront la même limite.
|
*/

import limiter from '@adonisjs/limiter/services/main'

/**
 * Limite A — par IP, sur login et signup : 30 requêtes par minute.
 * Freine un robot qui envoie des requêtes en boucle depuis une machine.
 * Chaque route a son propre compteur.
 */
export const authIpThrottle = limiter.define('auth_ip', (ctx) => {
  let routeName = 'auth'
  if (ctx.route?.name) {
    routeName = ctx.route.name
  }

  return limiter.allowRequests(30).every('1 minute').usingKey(`${routeName}_${ctx.request.ip()}`)
})

/**
 * Limites B et C — échecs de connexion uniquement.
 * Un login réussi remet les deux compteurs à zéro.
 *
 * B. IP + email : 5 échecs → bloqué 15 minutes.
 *    Bloque quelqu'un qui devine le mot de passe d'un compte précis.
 * C. Email seul : 20 échecs par heure → bloqué 30 minutes.
 *    Bloque une attaque sur un compte depuis plusieurs IP. Le seuil est
 *    plus large que B pour qu'un inconnu ne puisse pas facilement bloquer
 *    le compte de quelqu'un d'autre.
 */
export function loginFailuresLimiter(ip: string, email: string) {
  return limiter.multi([
    {
      key: `login_ip_email_${ip}_${email}`,
      requests: 5,
      duration: '15 minutes',
      blockDuration: '15 minutes',
    },
    {
      key: `login_email_${email}`,
      requests: 20,
      duration: '1 hour',
      blockDuration: '30 minutes',
    },
  ])
}

/**
 * Soumission d'un exercice (le code JS tourne dans le bac à sable) :
 * - par utilisateur : 10 soumissions par minute ;
 * - par IP : 100 par minute.
 * À placer APRÈS le middleware auth (l'utilisateur doit être connu).
 */
export const exerciseUserThrottle = limiter.define('exercise_user', (ctx) => {
  let key = `ip_${ctx.request.ip()}`
  if (ctx.auth.user) {
    key = `user_${ctx.auth.user.id}`
  }
  return limiter.allowRequests(10).every('1 minute').usingKey(key)
})

export const exerciseIpThrottle = limiter.define('exercise_ip', (ctx) => {
  return limiter.allowRequests(100).every('1 minute').usingKey(`ip_${ctx.request.ip()}`)
})
