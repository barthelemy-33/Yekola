/*
 * Leçon tout juste réussie : le chemin du cours fait briller son nœud une
 * fois (éclat de lumière), au retour de l'écran de fin. Gardé le temps de
 * l'onglet (sessionStorage), oublié dès qu'une autre leçon s'ouvre.
 */

const KEY = 'yekola-lecon-reussie'

export function markLessonDone(lessonId: number) {
  try {
    sessionStorage.setItem(KEY, String(lessonId))
  } catch {
    // Stockage refusé : pas d'éclat, rien de grave.
  }
}

export function clearLessonDone() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // Stockage refusé : rien à oublier.
  }
}

/**
 * Leçon tout juste réussie, ou null. Le chemin l'oublie ensuite avec
 * clearLessonDone() : l'éclat ne se joue qu'une fois.
 */
export function readLessonDone(): number | null {
  try {
    const stored = sessionStorage.getItem(KEY)
    const id = Number(stored)
    if (stored && Number.isInteger(id) && id > 0) {
      return id
    }
  } catch {
    // Stockage refusé.
  }
  return null
}
