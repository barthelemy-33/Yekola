import db from '@adonisjs/lucid/services/db'

/**
 * Lignes périmées de la table `rate_limits` (limites anti-abus). Leurs clés
 * contiennent des adresses IP : la page Confidentialité dit qu'elles ne
 * servent que peu de temps. Une ligne est périmée quand son expiration
 * (`expire`, en millisecondes) est passée ; elle ne compte plus pour aucune
 * limite. Les lignes sans expiration ne sont jamais créées par nos limites :
 * on n'y touche pas.
 *
 * Renvoie le nombre de lignes effacées.
 */
export async function pruneRateLimits(now: number = Date.now()): Promise<number> {
  const deleted = await db.from('rate_limits').where('expire', '<', now).delete()
  return Number(deleted)
}
