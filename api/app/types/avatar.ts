/**
 * Avatar d'un élève : une liste de numéros, un par couche, dans cet ordre.
 * Le front dessine chaque choix ; le serveur vérifie seulement les numéros.
 *
 * ⚠️ Règle de compatibilité (les apps installées gardent l'ancien front) :
 * - un nouveau choix s'ajoute À LA FIN de sa couche (le compte augmente),
 *   jamais au milieu, et on ne retire jamais un choix : les numéros déjà
 *   enregistrés gardent leur sens ;
 * - une nouvelle couche s'ajoute à la fin de la liste. L'api accepte alors
 *   aussi les listes plus courtes de l'ancien front (AVATAR_MIN_LAYERS) ; la
 *   couche absente vaut 0.
 */
export const AVATAR_LAYERS = [
  { name: 'skin', choices: 4 },
  { name: 'hair', choices: 6 },
  { name: 'eyes', choices: 3 },
  // 0 : pas de lunettes, puis 3 modèles
  { name: 'glasses', choices: 4 },
  { name: 'clothes', choices: 3 },
  { name: 'background', choices: 6 },
  // Ajoutées après les 6 premières : un avatar plus ancien les reçoit à 0
  { name: 'hairColor', choices: 8 },
  { name: 'glassesColor', choices: 7 },
  { name: 'clothesColor', choices: 8 },
] as const

/** Nombre de couches que le plus ancien front encore accepté envoie. */
export const AVATAR_MIN_LAYERS = 6

export type Avatar = number[]

/** Vrai si la liste est un avatar valide pour ce serveur. */
export function isValidAvatar(value: unknown): value is Avatar {
  if (!Array.isArray(value)) {
    return false
  }
  if (value.length < AVATAR_MIN_LAYERS || value.length > AVATAR_LAYERS.length) {
    return false
  }
  for (const [index, choice] of value.entries()) {
    if (!Number.isInteger(choice) || choice < 0 || choice >= AVATAR_LAYERS[index].choices) {
      return false
    }
  }
  return true
}
