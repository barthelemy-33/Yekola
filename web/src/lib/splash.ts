import { prefersReducedMotion } from './motion.ts'

/** Durée du fondu, identique à la transition de #splash dans index.html. */
export const SPLASH_FADE_MS = 300

/**
 * Retire l'écran de démarrage écrit dans index.html : fondu, puis suppression.
 * Sans fondu si le téléphone demande moins de mouvement.
 */
export function hideSplash() {
  const splash = document.getElementById('splash')
  if (!splash || splash.classList.contains('splash-out')) {
    return
  }
  if (prefersReducedMotion()) {
    splash.remove()
    return
  }
  splash.classList.add('splash-out')
  window.setTimeout(() => splash.remove(), SPLASH_FADE_MS)
}
