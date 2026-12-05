/**
 * Limites de la vérification des exercices (voir ROADMAP.md, étape 5).
 */
export const EXERCISE_LIMITS = {
  /** Taille maximale du code soumis (caractères) */
  codeMaxLength: 20_000,
  /** Temps d'exécution du code JS (interruption par le moteur) */
  timeMs: 1000,
  /** Au-delà, le worker est tué (ex. bombe mémoire que l'interruption ne coupe pas) */
  hardTimeoutMs: 2000,
  /** Mémoire du moteur QuickJS */
  memoryBytes: 32 * 1024 * 1024,
  /** Pile du moteur : 256 Ko (au-delà, c'est la pile de Node qui déborderait) */
  stackBytes: 256 * 1024,
  /** Sortie console.log conservée */
  outputMaxLines: 100,
  outputMaxLength: 10_000,
  /** Exécutions JS simultanées et file d'attente */
  poolSize: 2,
  queueLimit: 20,
}
