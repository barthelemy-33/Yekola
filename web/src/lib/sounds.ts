/**
 * Sons de Yekola. Volume doux. Le contexte audio n'est créé qu'au premier
 * son, toujours joué juste après un toucher de l'élève (règle des
 * navigateurs). Réglage « Sons » (F6) : gardé sur l'appareil, activé par
 * défaut.
 *
 * Trois versions à l'essai (page /demo), avant d'en garder une :
 * - A « marimba » et B « cloche douce » : fabriquées avec Web Audio (rien à
 *   télécharger) ;
 * - C : vrais sons libres de droits (CC0, voir public/sounds/README.md),
 *   téléchargés au premier son seulement. Si un fichier ne charge pas, on
 *   joue la version A.
 */

export type Sound = 'correct' | 'wrong' | 'done'
export type SoundVersion = 'a' | 'b' | 'c'

export const SOUND_VERSIONS: SoundVersion[] = ['a', 'b', 'c']
export const DEFAULT_VERSION: SoundVersion = 'a'

const SOUNDS_KEY = 'yekola-sons'
const VERSION_KEY = 'yekola-sons-version'
/** Volume général, doux (0 à 1) : le même pour les 3 versions. */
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

interface Voice {
  partials: Overtone[]
  /** Filtre qui adoucit les aigus (hertz), si besoin. */
  lowpass?: number
  melodies: Record<Sound, Note[]>
}

/**
 * A, marimba : lame de bois frappée. Harmoniques 4× et 10× très courtes
 * (le « toc » boisé), puis le son principal qui s'éteint vite.
 */
const MARIMBA: Voice = {
  partials: [
    { ratio: 1, level: 1, decay: 1 },
    { ratio: 4, level: 0.3, decay: 0.25 },
    { ratio: 10, level: 0.08, decay: 0.08 },
  ],
  melodies: {
    // Deux notes qui montent (do, sol) : c'est juste.
    correct: [
      { frequency: 523, at: 0, duration: 0.22 },
      { frequency: 784, at: 0.09, duration: 0.3 },
    ],
    // Deux notes graves qui descendent, sans agressivité : c'est faux.
    wrong: [
      { frequency: 294, at: 0, duration: 0.25 },
      { frequency: 233, at: 0.13, duration: 0.35 },
    ],
    // Leçon réussie : arpège qui monte, petite reprise, accord qui résonne.
    done: [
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

/**
 * B, cloche douce : harmoniques un peu décalées (comme une petite cloche),
 * chute plus longue, aigus adoucis par un filtre.
 */
const BELL: Voice = {
  partials: [
    { ratio: 1, level: 1, decay: 1 },
    { ratio: 2.76, level: 0.35, decay: 0.5 },
    { ratio: 5.4, level: 0.12, decay: 0.25 },
  ],
  lowpass: 3500,
  melodies: {
    correct: [
      { frequency: 880, at: 0, duration: 0.35 },
      { frequency: 1319, at: 0.09, duration: 0.5 },
    ],
    wrong: [
      { frequency: 392, at: 0, duration: 0.35 },
      { frequency: 311, at: 0.14, duration: 0.5 },
    ],
    done: [
      { frequency: 784, at: 0, duration: 0.35 },
      { frequency: 988, at: 0.1, duration: 0.35 },
      { frequency: 1175, at: 0.2, duration: 0.35 },
      { frequency: 1568, at: 0.3, duration: 0.45 },
      { frequency: 1175, at: 0.5, duration: 0.3 },
      { frequency: 1568, at: 0.6, duration: 0.3 },
      { frequency: 1568, at: 0.72, duration: 0.8, level: 0.45 },
      { frequency: 1175, at: 0.72, duration: 0.8, level: 0.45 },
      { frequency: 784, at: 0.72, duration: 0.8, level: 0.45 },
    ],
  },
}

const VOICES: Record<'a' | 'b', Voice> = { a: MARIMBA, b: BELL }

/** C : fichiers libres de droits (CC0), dans public/sounds/. */
export const SOUND_FILES: Record<Sound, string> = {
  correct: '/sounds/correct.ogg',
  wrong: '/sounds/wrong.ogg',
  done: '/sounds/done.ogg',
}

/** Au-delà de ce délai (premier chargement lent), on joue A à la place. */
export const FILE_WAIT_MS = 400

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

/** Version jouée dans les leçons (choisie sur /demo pendant l'essai). */
export function soundVersion(): SoundVersion {
  try {
    const stored = window.localStorage.getItem(VERSION_KEY)
    for (const version of SOUND_VERSIONS) {
      if (stored === version) {
        return version
      }
    }
  } catch {
    // Stockage refusé : version par défaut.
  }
  return DEFAULT_VERSION
}

export function setSoundVersion(version: SoundVersion) {
  try {
    window.localStorage.setItem(VERSION_KEY, version)
  } catch {
    // Stockage refusé : la version par défaut reste.
  }
}

let context: AudioContext | null = null
let buffers: Partial<Record<Sound, Promise<AudioBuffer | null>>> = {}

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

/** Pour les tests : oublie le contexte audio et les fichiers chargés. */
export function resetSounds() {
  context = null
  buffers = {}
}

/** Un ton (2 demi-tons) plus haut par pas. */
export function pitchFactor(step: number): number {
  return Math.pow(2, (step * 2) / 12)
}

/** Fréquences jouées par A ou B (un oscillateur par harmonique), dans l'ordre. */
export function synthFrequencies(sound: Sound, step = 0, version: 'a' | 'b' = 'a'): number[] {
  const voice = VOICES[version]
  const result: number[] = []
  for (const note of voice.melodies[sound]) {
    for (const partial of voice.partials) {
      result.push(Math.round(note.frequency * pitchFactor(step) * partial.ratio))
    }
  }
  return result
}

function playSynth(audio: AudioContext, voice: Voice, sound: Sound, step: number) {
  const start = audio.currentTime
  let output: AudioNode = audio.destination
  if (voice.lowpass) {
    const filter = audio.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = voice.lowpass
    filter.connect(audio.destination)
    output = filter
  }
  // Somme des harmoniques ramenée à 1 : même volume pour chaque version.
  let total = 0
  for (const partial of voice.partials) {
    total += partial.level
  }
  for (const note of voice.melodies[sound]) {
    for (const partial of voice.partials) {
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
}

/** Télécharge et décode un fichier de la version C (une seule fois). */
function loadFile(audio: AudioContext, sound: Sound): Promise<AudioBuffer | null> {
  const known = buffers[sound]
  if (known) {
    return known
  }
  const loading = fetch(SOUND_FILES[sound])
    .then((response) => {
      if (!response.ok) {
        throw new Error(`son ${sound} : ${response.status}`)
      }
      return response.arrayBuffer()
    })
    .then((data) => audio.decodeAudioData(data))
    .catch(() => null)
  buffers[sound] = loading
  return loading
}

/** Version C : joue le fichier, ou A s'il ne charge pas (ou trop tard). */
function playFile(audio: AudioContext, sound: Sound, step: number): Promise<void> {
  const asked = performance.now()
  // Premier son : on charge les trois fichiers d'un coup.
  for (const other of Object.keys(SOUND_FILES) as Sound[]) {
    void loadFile(audio, other)
  }
  return loadFile(audio, sound).then((buffer) => {
    if (!buffer || performance.now() - asked > FILE_WAIT_MS) {
      playSynth(audio, MARIMBA, sound, step)
      return
    }
    const source = audio.createBufferSource()
    const gain = audio.createGain()
    source.buffer = buffer
    // Combo : lecture un peu plus rapide, donc un ton plus haut par pas.
    source.playbackRate.value = pitchFactor(step)
    gain.gain.value = VOLUME
    source.connect(gain)
    gain.connect(audio.destination)
    source.start()
  })
}

/**
 * Joue un son, si les sons sont activés. Ne fait jamais planter la leçon.
 * `step` monte le son d'un ton par pas (combo de bonnes réponses).
 * La promesse rendue (utile aux tests) n'échoue jamais.
 */
export function playSound(
  sound: Sound,
  step = 0,
  version: SoundVersion = soundVersion()
): Promise<void> {
  if (!soundsEnabled()) {
    return Promise.resolve()
  }
  try {
    const audio = audioContext()
    if (!audio) {
      return Promise.resolve()
    }
    if (version === 'c') {
      return playFile(audio, sound, step).catch(() => {})
    }
    playSynth(audio, VOICES[version], sound, step)
  } catch {
    // Son impossible (navigateur ancien) : la leçon continue sans.
  }
  return Promise.resolve()
}
