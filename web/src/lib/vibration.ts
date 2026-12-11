import { useSyncExternalStore } from 'react'

/*
 * Vibrations (docs/design.md, section 10) : courte à chaque bonne réponse,
 * plus longue en fin de leçon réussie. Seulement là où le navigateur sait
 * vibrer (Android) : sur iPhone, navigator.vibrate n'existe pas, rien ne se
 * passe et le réglage n'est pas affiché. Réglage « Vibrations » gardé sur
 * l'appareil, activé par défaut.
 */

export type Vibration = 'correct' | 'done'

export const VIBRATIONS_KEY = 'yekola-vibrations'

/** Durées en millisecondes (vibration, pause, vibration…). */
export const PATTERNS: Record<Vibration, number[]> = {
  correct: [25],
  done: [60, 50, 60, 50, 180],
}

const listeners = new Set<() => void>()

export function canVibrate(): boolean {
  return typeof navigator.vibrate === 'function'
}

export function vibrationsEnabled(): boolean {
  try {
    return localStorage.getItem(VIBRATIONS_KEY) !== 'off'
  } catch {
    return true
  }
}

export function setVibrationsEnabled(enabled: boolean) {
  let value = 'off'
  if (enabled) {
    value = 'on'
  }
  try {
    localStorage.setItem(VIBRATIONS_KEY, value)
  } catch {
    // Stockage refusé : le réglage durera le temps de la page.
  }
  for (const listener of listeners) {
    listener()
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Réglage « Vibrations », suivi en direct. */
export function useVibrationsEnabled(): boolean {
  return useSyncExternalStore(subscribe, vibrationsEnabled)
}

/** Fait vibrer le téléphone, si possible et permis. Ne plante jamais. */
export function vibrate(kind: Vibration) {
  if (!vibrationsEnabled() || !canVibrate()) {
    return
  }
  try {
    navigator.vibrate(PATTERNS[kind])
  } catch {
    // Vibration refusée : la leçon continue.
  }
}
