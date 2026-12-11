import { useSyncExternalStore } from 'react'
import { useMediaQuery } from './use_media.ts'

/*
 * Mouvement à l'écran (docs/design.md, section 10). Les effets sont réduits
 * (aucune animation) si le téléphone le demande, ou si l'élève choisit
 * « Effets : réduits » dans son profil. Le réglage est gardé sur l'appareil
 * et posé sur <html data-effects="reduced"> : le CSS coupe alors tout.
 */

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

export type EffectsChoice = 'normal' | 'reduced'

export const EFFECTS_KEY = 'yekola-effets'

const listeners = new Set<() => void>()

/** Choix gardé en mémoire quand le stockage est refusé. */
let memory: EffectsChoice | null = null

export function readEffects(): EffectsChoice {
  try {
    if (localStorage.getItem(EFFECTS_KEY) === 'reduced') {
      return 'reduced'
    }
  } catch {
    // Stockage indisponible : effets normaux.
  }
  return 'normal'
}

/** Pose le réglage sur <html> (le CSS coupe les animations s'il est réduit). */
export function applyEffects(choice: EffectsChoice) {
  if (choice === 'reduced') {
    document.documentElement.setAttribute('data-effects', 'reduced')
    return
  }
  document.documentElement.removeAttribute('data-effects')
}

export function storeEffects(choice: EffectsChoice) {
  try {
    localStorage.setItem(EFFECTS_KEY, choice)
  } catch {
    // Stockage indisponible : le choix vaut pour cette visite.
    memory = choice
  }
  applyEffects(choice)
  for (const listener of listeners) {
    listener()
  }
}

function currentEffects(): EffectsChoice {
  if (memory) {
    return memory
  }
  return readEffects()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Réglage « Effets », suivi en direct. */
export function useEffectsChoice(): EffectsChoice {
  return useSyncExternalStore(subscribe, currentEffects)
}

/** Vrai si le téléphone demande moins de mouvement, ou si les effets sont réduits. */
export function prefersReducedMotion(): boolean {
  if (currentEffects() === 'reduced') {
    return true
  }
  if (typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

/** Version suivie en direct de prefersReducedMotion(), pour les composants. */
export function useReducedMotion(): boolean {
  const system = useMediaQuery(REDUCED_MOTION_QUERY)
  const choice = useEffectsChoice()
  return system || choice === 'reduced'
}

/** Pour les tests : oublie le choix gardé en mémoire. */
export function resetEffects() {
  memory = null
  applyEffects('normal')
}
