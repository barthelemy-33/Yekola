/*
|--------------------------------------------------------------------------
| Limites de requêtes (rate limiting)
|--------------------------------------------------------------------------
|
| Toutes les limites de Yekola sont définies ici.
|
| ⚠️ Production : request.ip() renvoie la vraie IP de l'élève parce que
| l'api fait confiance au proxy Caddy, sur la même machine, et à lui seul
| (`trustProxy` dans config/app.ts, app/services/proxy.ts). Si le proxy
| passe un jour sur une autre machine, changer cette règle, sinon tous les
| élèves partageront la même limite.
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

/**
 * QCM question par question : un QCM de 8 questions avec ses reprises fait
 * une vingtaine d'envois. 60 par minute et par élève laisse de la marge,
 * 300 par minute et par IP (salle de classe, cybercafé).
 */
export const quizUserThrottle = limiter.define('quiz_user', (ctx) => {
  let key = `ip_${ctx.request.ip()}`
  if (ctx.auth.user) {
    key = `user_${ctx.auth.user.id}`
  }
  return limiter.allowRequests(60).every('1 minute').usingKey(key)
})

export const quizIpThrottle = limiter.define('quiz_ip', (ctx) => {
  return limiter.allowRequests(300).every('1 minute').usingKey(`ip_${ctx.request.ip()}`)
})

export const exerciseIpThrottle = limiter.define('exercise_ip', (ctx) => {
  return limiter.allowRequests(100).every('1 minute').usingKey(`ip_${ctx.request.ip()}`)
})

/**
 * Mot de passe oublié — demande d'un code :
 * - par IP : 10 demandes par heure (middleware de la route) ;
 * - par email : 3 demandes par heure (dans le contrôleur, après validation).
 * Le compteur par email avance que le compte existe ou non : la réponse
 * ne révèle donc rien.
 */
export const forgotPasswordIpThrottle = limiter.define('forgot_password_ip', (ctx) => {
  return limiter.allowRequests(10).every('1 hour').usingKey(`forgot_ip_${ctx.request.ip()}`)
})

export function forgotPasswordEmailLimiter() {
  return limiter.use({ requests: 3, duration: '1 hour' })
}

/**
 * Mot de passe oublié — saisie du code : 20 essais par IP toutes les
 * 15 minutes. Chaque code n'accepte de toute façon que 5 essais.
 */
export const resetPasswordIpThrottle = limiter.define('reset_password_ip', (ctx) => {
  return limiter.allowRequests(20).every('15 minutes').usingKey(`reset_ip_${ctx.request.ip()}`)
})

/**
 * Vérification de l'email (utilisateur connecté) :
 * - renvoi d'un code : 3 par heure par compte, 10 par heure par IP ;
 * - saisie du code : 20 essais par IP toutes les 15 minutes.
 * À placer APRÈS le middleware auth.
 */
export const verificationSendUserThrottle = limiter.define('verification_send_user', (ctx) => {
  const user = ctx.auth.getUserOrFail()
  return limiter.allowRequests(3).every('1 hour').usingKey(`verify_send_user_${user.id}`)
})

export const verificationSendIpThrottle = limiter.define('verification_send_ip', (ctx) => {
  return limiter.allowRequests(10).every('1 hour').usingKey(`verify_send_ip_${ctx.request.ip()}`)
})

export const verifyEmailIpThrottle = limiter.define('verify_email_ip', (ctx) => {
  return limiter.allowRequests(20).every('15 minutes').usingKey(`verify_ip_${ctx.request.ip()}`)
})

/**
 * Actions sensibles du compte connecté (email, mot de passe, suppression) :
 * 5 mots de passe faux → bloqué 15 minutes (compteur par compte, remis à
 * zéro quand le mot de passe est bon).
 */
export function accountPasswordLimiter() {
  return limiter.use({ requests: 5, duration: '15 minutes', blockDuration: '15 minutes' })
}

/**
 * Changement d'email : 3 par heure par compte. À placer APRÈS auth.
 */
export const changeEmailThrottle = limiter.define('change_email_user', (ctx) => {
  const user = ctx.auth.getUserOrFail()
  return limiter.allowRequests(3).every('1 hour').usingKey(`change_email_user_${user.id}`)
})

/**
 * Code de confirmation (comptes sans mot de passe) : 3 par heure par compte,
 * 10 par heure par IP. À placer APRÈS auth.
 */
export const confirmationCodeUserThrottle = limiter.define('confirmation_code_user', (ctx) => {
  const user = ctx.auth.getUserOrFail()
  return limiter.allowRequests(3).every('1 hour').usingKey(`confirm_code_user_${user.id}`)
})

export const confirmationCodeIpThrottle = limiter.define('confirmation_code_ip', (ctx) => {
  return limiter.allowRequests(10).every('1 hour').usingKey(`confirm_code_ip_${ctx.request.ip()}`)
})

/**
 * Création de comptes invités (« Continuer sur le navigateur »), par IP :
 * 20 par heure et 60 par jour. Seuils larges : une salle de classe ou un
 * cybercafé partage souvent la même IP, et un réseau mobile aussi.
 * Un robot qui crée des invités en boucle est arrêté vite ; les invités
 * inactifs sont supprimés après 30 jours (`node ace guests:prune`).
 */
export const guestHourlyIpThrottle = limiter.define('guest_ip_hour', (ctx) => {
  return limiter.allowRequests(20).every('1 hour').usingKey(`ip_${ctx.request.ip()}`)
})

export const guestDailyIpThrottle = limiter.define('guest_ip_day', (ctx) => {
  return limiter.allowRequests(60).every('1 day').usingKey(`ip_${ctx.request.ip()}`)
})
