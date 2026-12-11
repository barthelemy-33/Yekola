import type { MessageKey } from '../i18n/types.ts'

/**
 * Combo de bonnes réponses dans une leçon (docs/design.md, section 10).
 * Calcul pur : le serveur ne s'en sert pas, c'est seulement un encouragement.
 *
 * - le combo compte les bonnes réponses de suite (reprises comprises) ;
 *   une mauvaise réponse le remet à zéro ;
 * - palier 0 (moins de 3) : barre bleue, messages simples ;
 * - palier 1 (3 ou 4 de suite) : barre jaune, « 3 de suite ! » ;
 * - palier 2 (5 et plus) : barre orange, messages plus forts.
 */

export type ComboTier = 0 | 1 | 2

/** À partir de combien de bonnes réponses de suite on l'annonce. */
export const COMBO_MIN = 3
/** Palier le plus haut. */
export const COMBO_HOT = 5
/** Le son monte d'un ton par bonne réponse de suite, jusqu'à cette limite. */
export const MAX_PITCH_STEPS = 6

export function comboTier(streak: number): ComboTier {
  if (streak >= COMBO_HOT) {
    return 2
  }
  if (streak >= COMBO_MIN) {
    return 1
  }
  return 0
}

const MESSAGES: Record<ComboTier, MessageKey[]> = {
  0: ['lesson.correct.0', 'lesson.correct.1', 'lesson.correct.2', 'lesson.correct.3'],
  1: ['lesson.combo.warm.0', 'lesson.combo.warm.1', 'lesson.combo.warm.2'],
  2: ['lesson.combo.hot.0', 'lesson.combo.hot.1', 'lesson.combo.hot.2'],
}

/**
 * Message d'une bonne réponse : il monte de niveau avec le combo, et change
 * d'une réponse à l'autre (`count` : nombre de réponses déjà données).
 */
export function correctMessage(streak: number, count: number): MessageKey {
  const list = MESSAGES[comboTier(streak)]
  return list[count % list.length] ?? 'lesson.correct.0'
}

/** Hauteur du son « juste » : 0 pour la première, puis un ton de plus à chaque fois. */
export function pitchStep(streak: number): number {
  if (streak <= 1) {
    return 0
  }
  return Math.min(streak - 1, MAX_PITCH_STEPS)
}
