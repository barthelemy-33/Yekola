import type { HttpContext } from '@adonisjs/core/http'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type User from '#models/user'

/**
 * Chaque session garde le numéro `session_version` du compte au moment de la
 * connexion. Augmenter ce numéro ferme toutes les sessions du compte : le
 * middleware silent_auth déconnecte une session dont le numéro est dépassé.
 */
const SESSION_KEY = 'session_version'

/** Cookie « se souvenir de moi » du garde `web` */
const REMEMBER_COOKIE = 'remember_web'

export async function startSession(ctx: HttpContext, user: User, remember: boolean) {
  await ctx.auth.use('web').login(user, remember)
  ctx.session.put(SESSION_KEY, user.sessionVersion)
}

/**
 * Ferme toutes les sessions du compte (sur tous les appareils) : nouveau
 * numéro de session, et suppression des jetons « se souvenir de moi ».
 * À appeler dans la transaction qui change le mot de passe.
 */
export async function closeAllSessions(trx: TransactionClientContract, user: User) {
  user.useTransaction(trx)
  user.sessionVersion = user.sessionVersion + 1
  await user.save()
  await trx.from('remember_me_tokens').where('tokenable_id', user.id).delete()
}

/**
 * Vrai si la session courante est encore valable pour ce compte.
 * - Numéro en session = numéro du compte : valable.
 * - Pas de numéro en session et connexion par « se souvenir de moi » : une
 *   nouvelle session vient d'être ouverte avec un jeton encore valable (les
 *   jetons sont supprimés quand les sessions sont fermées) ; on la numérote.
 * - Sinon (numéro dépassé, ou session sans numéro) : à fermer.
 */
export function checkSession(ctx: HttpContext, user: User) {
  const stored = ctx.session.get(SESSION_KEY)
  if (stored === undefined && ctx.auth.use('web').viaRemember) {
    ctx.session.put(SESSION_KEY, user.sessionVersion)
    return true
  }
  return stored === user.sessionVersion
}

/**
 * Après closeAllSessions, garde l'appareil courant connecté : nouvelle
 * session avec le nouveau numéro, et nouveau jeton « se souvenir de moi »
 * s'il en avait un.
 */
export async function keepCurrentSession(ctx: HttpContext, user: User) {
  const remember = Boolean(ctx.request.encryptedCookie(REMEMBER_COOKIE))
  await startSession(ctx, user, remember)
}
