/*
 * Leçon tout juste réussie : le chemin du cours fait briller son nœud une
 * fois (éclat de lumière), au retour de l'écran de fin, et la leçon que le
 * serveur vient de débloquer ouvre son cadenas. Gardé le temps de l'onglet
 * (sessionStorage), oublié dès qu'une autre leçon s'ouvre.
 */

const KEY = 'yekola-lecon-reussie'
const UNLOCKED_KEY = 'yekola-lecon-debloquee'

/** `unlockedId` : leçon débloquée par cette réussite, selon le serveur (ou null). */
export function markLessonDone(lessonId: number, unlockedId: number | null = null) {
  try {
    sessionStorage.setItem(KEY, String(lessonId))
    if (unlockedId === null) {
      sessionStorage.removeItem(UNLOCKED_KEY)
    } else {
      sessionStorage.setItem(UNLOCKED_KEY, String(unlockedId))
    }
  } catch {
    // Stockage refusé : pas d'éclat, rien de grave.
  }
}

export function clearLessonDone() {
  try {
    sessionStorage.removeItem(KEY)
    sessionStorage.removeItem(UNLOCKED_KEY)
  } catch {
    // Stockage refusé : rien à oublier.
  }
}

function readId(key: string): number | null {
  try {
    const stored = sessionStorage.getItem(key)
    const id = Number(stored)
    if (stored && Number.isInteger(id) && id > 0) {
      return id
    }
  } catch {
    // Stockage refusé.
  }
  return null
}

/** Leçon que la dernière réussite a débloquée (cadenas qui s'ouvre), ou null. */
export function readLessonUnlocked(): number | null {
  return readId(UNLOCKED_KEY)
}

/**
 * Leçon tout juste réussie, ou null. Le chemin l'oublie ensuite avec
 * clearLessonDone() : l'éclat ne se joue qu'une fois.
 */
export function readLessonDone(): number | null {
  return readId(KEY)
}
