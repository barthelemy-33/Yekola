/**
 * Avatar : une liste de numéros, un par couche, dans l'ordre de AVATAR_LAYERS
 * (le même que api/app/types/avatar.ts). Le serveur vérifie les numéros ; le
 * front les dessine (components/avatar/).
 *
 * ⚠️ Un nouveau choix s'ajoute à la fin de sa couche, une nouvelle couche à
 * la fin de la liste : les numéros déjà enregistrés gardent leur sens.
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

export type AvatarLayer = (typeof AVATAR_LAYERS)[number]['name']

/**
 * Onglets du créateur : chaque onglet regroupe sa couleur (en premier) et
 * sa forme.
 */
export const AVATAR_TABS: { name: AvatarLayer; layers: AvatarLayer[] }[] = [
  { name: 'skin', layers: ['skin'] },
  { name: 'hair', layers: ['hairColor', 'hair'] },
  { name: 'eyes', layers: ['eyes'] },
  { name: 'glasses', layers: ['glassesColor', 'glasses'] },
  { name: 'clothes', layers: ['clothesColor', 'clothes'] },
  { name: 'background', layers: ['background'] },
]

/** Position d'une couche dans la liste de numéros. */
export function layerIndex(layer: AvatarLayer): number {
  let index = 0
  for (const known of AVATAR_LAYERS) {
    if (known.name === layer) {
      return index
    }
    index += 1
  }
  return 0
}

/** Avatar de départ du créateur : le premier choix de chaque couche. */
export function defaultAvatar(): number[] {
  const avatar: number[] = []
  for (let index = 0; index < AVATAR_LAYERS.length; index++) {
    avatar.push(0)
  }
  return avatar
}

/**
 * Avatar prêt à dessiner. Une couche absente (avatar enregistré avant elle)
 * ou un choix inconnu de cette version du front (ajouté depuis par le
 * serveur) devient 0 : on dessine toujours quelque chose de correct.
 */
export function normalizeAvatar(avatar: number[]): number[] {
  const normalized: number[] = []
  let index = 0
  for (const layer of AVATAR_LAYERS) {
    const choice = avatar[index]
    let value = 0
    if (choice !== undefined && Number.isInteger(choice) && choice >= 0 && choice < layer.choices) {
      value = choice
    }
    normalized.push(value)
    index += 1
  }
  return normalized
}

/** Numéro de la couche `layer` dans un avatar normalisé. */
export function choiceOf(avatar: number[], layer: AvatarLayer): number {
  let index = 0
  for (const known of AVATAR_LAYERS) {
    if (known.name === layer) {
      return avatar[index] ?? 0
    }
    index += 1
  }
  return 0
}

/** Initiale affichée sans avatar (vide pour un nom absent). */
export function initialOf(name: string | null): string {
  if (!name) {
    return ''
  }
  const first = Array.from(name.trim())[0]
  if (first === undefined) {
    return ''
  }
  return first.toUpperCase()
}
