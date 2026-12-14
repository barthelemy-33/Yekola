/**
 * Sons de Yekola, fabriqués dans le navigateur (Web Audio) : rien à
 * télécharger. Volume doux. Le contexte audio n'est créé qu'au premier son,
 * toujours joué juste après un toucher de l'élève (règle des navigateurs).
 * Réglage « Sons » (F6) : gardé sur l'appareil, activé par défaut.
 *
 * Timbres chauds plutôt que des « bips » : bonne réponse et victoire au
 * marimba, mauvaise réponse en cloche douce.
 */

import { useSyncExternalStore } from 'react'

export type Sound = 'correct' | 'wrong' | 'done'

const SOUNDS_KEY = 'yekola-sons'
/** Volume général, doux (0 à 1). */
export const VOLUME = 0.12

/**
 * Un harmonique du timbre : fréquence (multiple de la note), part du volume,
 * et durée de la chute (part de la durée de la note).
 */
interface Overtone {
  ratio: number
  level: number
  decay: number
}

interface Note {
  frequency: number
  /** Début, en secondes après le lancement. */
  at: number
  /** Durée de la chute du son principal, en secondes. */
  duration: number
  /** Part du volume (1 par défaut) : plus bas pour les notes jouées ensemble. */
  level?: number
}

interface Timbre {
  partials: Overtone[]
  /** Filtre qui adoucit les aigus (hertz), si besoin. */
  lowpass?: number
}

/**
 * Marimba : lame de bois frappée. Harmoniques 4× et 10× très courtes
 * (le « toc » boisé), puis le son principal qui s'éteint vite.
 */
const MARIMBA: Timbre = {
  partials: [
    { ratio: 1, level: 1, decay: 1 },
    { ratio: 4, level: 0.3, decay: 0.25 },
    { ratio: 10, level: 0.08, decay: 0.08 },
  ],
}

/**
 * Cloche douce : harmoniques un peu décalées (comme une petite cloche),
 * chute plus longue, aigus adoucis par un filtre.
 */
const BELL: Timbre = {
  partials: [
    { ratio: 1, level: 1, decay: 1 },
    { ratio: 2.76, level: 0.35, decay: 0.5 },
    { ratio: 5.4, level: 0.12, decay: 0.25 },
  ],
  lowpass: 3500,
}

const SOUNDS: Record<Sound, { timbre: Timbre; notes: Note[] }> = {
  // Marimba, deux notes qui montent (do, sol) : c'est juste.
  correct: {
    timbre: MARIMBA,
    notes: [
      { frequency: 523, at: 0, duration: 0.22 },
      { frequency: 784, at: 0.09, duration: 0.3 },
    ],
  },
  // Cloche douce, deux notes qui descendent, sans agressivité : c'est faux.
  wrong: {
    timbre: BELL,
    notes: [
      { frequency: 392, at: 0, duration: 0.35 },
      { frequency: 311, at: 0.14, duration: 0.5 },
    ],
  },
  // Marimba, leçon réussie : arpège qui monte, petite reprise, accord qui résonne.
  done: {
    timbre: MARIMBA,
    notes: [
      { frequency: 523, at: 0, duration: 0.25 },
      { frequency: 659, at: 0.1, duration: 0.25 },
      { frequency: 784, at: 0.2, duration: 0.25 },
      { frequency: 1047, at: 0.3, duration: 0.3 },
      { frequency: 784, at: 0.5, duration: 0.2 },
      { frequency: 1047, at: 0.6, duration: 0.2 },
      { frequency: 1047, at: 0.72, duration: 0.7, level: 0.45 },
      { frequency: 784, at: 0.72, duration: 0.7, level: 0.45 },
      { frequency: 523, at: 0.72, duration: 0.7, level: 0.45 },
    ],
  },
}

export function soundsEnabled(): boolean {
  try {
    return window.localStorage.getItem(SOUNDS_KEY) !== 'off'
  } catch {
    return true
  }
}

const soundListeners = new Set<() => void>()

export function setSoundsEnabled(enabled: boolean) {
  try {
    let value = 'off'
    if (enabled) {
      value = 'on'
    }
    window.localStorage.setItem(SOUNDS_KEY, value)
  } catch {
    // Stockage refusé : le réglage durera le temps de la page.
  }
  for (const listener of soundListeners) {
    listener()
  }
}

function subscribeSounds(listener: () => void) {
  soundListeners.add(listener)
  return () => {
    soundListeners.delete(listener)
  }
}

/** Réglage « Sons », suivi en direct. */
export function useSoundsEnabled(): boolean {
  return useSyncExternalStore(subscribeSounds, soundsEnabled)
}

let context: AudioContext | null = null

function audioContext(): AudioContext | null {
  if (context) {
    return context
  }
  const Constructor = window.AudioContext
  if (typeof Constructor !== 'function') {
    return null
  }
  context = new Constructor()
  return context
}

/** Pour les tests : oublie le contexte audio. */
export function resetSounds() {
  context = null
}

/** Un ton (2 demi-tons) plus haut par pas. */
export function pitchFactor(step: number): number {
  return Math.pow(2, (step * 2) / 12)
}

/** Fréquences jouées (un oscillateur par harmonique), dans l'ordre. */
export function synthFrequencies(sound: Sound, step = 0): number[] {
  const { timbre, notes } = SOUNDS[sound]
  const result: number[] = []
  for (const note of notes) {
    for (const partial of timbre.partials) {
      result.push(Math.round(note.frequency * pitchFactor(step) * partial.ratio))
    }
  }
  return result
}

/**
 * Joue un son, si les sons sont activés. Ne fait jamais planter la leçon.
 * `step` monte le son d'un ton par pas (combo de bonnes réponses).
 */
export function playSound(sound: Sound, step = 0) {
  if (!soundsEnabled()) {
    return
  }
  try {
    const audio = audioContext()
    if (!audio) {
      return
    }
    const { timbre, notes } = SOUNDS[sound]
    const start = audio.currentTime
    let output: AudioNode = audio.destination
    if (timbre.lowpass) {
      const filter = audio.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = timbre.lowpass
      filter.connect(audio.destination)
      output = filter
    }
    // Somme des harmoniques ramenée à 1 : même volume pour chaque timbre.
    let total = 0
    for (const partial of timbre.partials) {
      total += partial.level
    }
    for (const note of notes) {
      for (const partial of timbre.partials) {
        const oscillator = audio.createOscillator()
        const gain = audio.createGain()
        const begin = start + note.at
        const end = begin + note.duration * partial.decay
        oscillator.type = 'sine'
        oscillator.frequency.value = Math.round(note.frequency * pitchFactor(step) * partial.ratio)
        // Attaque très courte (frappe), puis chute naturelle : pas de « bip ».
        gain.gain.setValueAtTime(0, begin)
        gain.gain.linearRampToValueAtTime(
          (VOLUME * (note.level ?? 1) * partial.level) / total,
          begin + 0.005
        )
        gain.gain.exponentialRampToValueAtTime(0.0001, end)
        oscillator.connect(gain)
        gain.connect(output)
        oscillator.start(begin)
        oscillator.stop(end + 0.02)
      }
    }
  } catch {
    // Son impossible (navigateur ancien) : la leçon continue sans.
  }
}
