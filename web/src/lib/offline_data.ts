import { API_CACHE } from './offline_rules.ts'

/**
 * Efface les copies de l'API gardées pour le hors ligne (déconnexion,
 * compte supprimé, autre compte sur l'appareil) : sur un téléphone partagé
 * ou dans un cybercafé, le suivant ne relit pas les données du précédent.
 * Les fichiers de l'app, eux, restent (rien de personnel).
 */
export async function clearOfflineData(): Promise<void> {
  if (typeof caches === 'undefined') {
    return
  }
  try {
    await caches.delete(API_CACHE)
  } catch {
    // Stockage indisponible (navigation privée…) : rien à effacer
  }
}
