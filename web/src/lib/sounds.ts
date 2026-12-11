/**
 * Sons de Yekola, fabriqués dans le navigateur (Web Audio) : rien à
 * télécharger. Volume doux. Le contexte audio n'est créé qu'au premier son,
 * toujours joué juste après un toucher de l'élève (règle des navigateurs).
 * Réglage « Sons » (F6) : gardé sur l'appareil, activé par défaut.
 */

export type Sound = 'correct' | 'wrong' | 'done'

const SOUNDS_KEY = 'yekola-sons'
/** Volume général, doux (0 à 1). */
export const VOLUME = 0.12

interface Note {
  frequency: number
  /** Début, en secondes après le lancement. */
  at: number
  duration: number
  /** Part du volume (1 par défaut) : plus bas pour les notes jouées ensemble. */
  level?: number
}

const MELODIES: Record<Sound, { wave: OscillatorType; notes: Note[] }> = {
  // Deux notes qui montent : c'est juste.
  correct: {
    wave: 'sine',
    notes: [
      { frequency: 784, at: 0, duration: 0.09 },
      { frequency: 1175, at: 0.08, duration: 0.16 },
    ],
  },
  // Deux notes graves qui descendent, sans agressivité : c'est faux.
  wrong: {
    wave: 'triangle',
    notes: [
      { frequency: 330, at: 0, duration: 0.12 },
      { frequency: 247, at: 0.11, duration: 0.2 },
    ],
  },
  // Leçon réussie : arpège qui monte, petite reprise, puis accord tenu
  // (environ 1,4 s, toujours au volume doux).
  done: {
    wave: 'sine',
    notes: [
      { frequency: 523, at: 0, duration: 0.12 },
      { frequency: 659, at: 0.1, duration: 0.12 },
      { frequency: 784, at: 0.2, duration: 0.12 },
      { frequency: 1047, at: 0.3, duration: 0.18 },
      { frequency: 784, at: 0.5, duration: 0.1 },
      { frequency: 1047, at: 0.6, duration: 0.1 },
      { frequency: 1319, at: 0.72, duration: 0.65, level: 0.45 },
      { frequency: 1047, at: 0.72, duration: 0.65, level: 0.45 },
      { frequency: 784, at: 0.72, duration: 0.65, level: 0.45 },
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
    const melody = MELODIES[sound]
    const start = audio.currentTime
    for (const note of melody.notes) {
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()
      oscillator.type = melody.wave
      oscillator.frequency.value = Math.round(note.frequency * pitchFactor(step))
      // Attaque et fin en douceur : pas de « clic ».
      gain.gain.setValueAtTime(0, start + note.at)
      gain.gain.linearRampToValueAtTime(VOLUME * (note.level ?? 1), start + note.at + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + note.at + note.duration)
      oscillator.connect(gain)
      gain.connect(audio.destination)
      oscillator.start(start + note.at)
      oscillator.stop(start + note.at + note.duration + 0.02)
    }
  } catch {
    // Son impossible (navigateur ancien) : la leçon continue sans.
  }
}
