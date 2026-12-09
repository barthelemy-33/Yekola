export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/** Vrai si le téléphone demande moins de mouvement. */
export function prefersReducedMotion(): boolean {
  if (typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}
