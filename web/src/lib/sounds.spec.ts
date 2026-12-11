import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import {
  DEFAULT_VERSION,
  FILE_WAIT_MS,
  pitchFactor,
  playSound,
  resetSounds,
  setSoundsEnabled,
  setSoundVersion,
  SOUND_FILES,
  soundsEnabled,
  soundVersion,
  synthFrequencies,
  VOLUME,
} from './sounds.ts'

interface Envelope {
  attackEnd: number
  peak: number
  fadeEnd: number
  /** Où va le son de cette note : la sortie, ou le filtre. */
  target?: unknown
}

interface FakeOscillator extends Envelope {
  target?: unknown
  type: string
  hertz: number
  start: number
  stop: number
}

/** Faux Web Audio : garde chaque oscillateur, filtre et lecture de fichier. */
function fakeAudio() {
  resetSounds()
  const created = vi.fn()
  const oscillators: FakeOscillator[] = []
  const filters: { type: string; hertz: number }[] = []
  const files: { rate: number; volume: number; buffer: unknown }[] = []
  const decoded: ArrayBuffer[] = []
  let decodeFails = false
  let sourceFails = false
  const filterNodes: unknown[] = []
  const filterTargets: unknown[] = []
  const destination = {}
  class FakeContext {
    currentTime = 0
    destination = destination
    constructor() {
      created()
    }
    createOscillator() {
      let envelope: Envelope = { attackEnd: 0, peak: 0, fadeEnd: 0 }
      const oscillator: FakeOscillator = {
        type: '',
        hertz: 0,
        start: 0,
        stop: 0,
        get attackEnd() {
          return envelope.attackEnd
        },
        get peak() {
          return envelope.peak
        },
        get fadeEnd() {
          return envelope.fadeEnd
        },
        get target() {
          return envelope.target
        },
      }
      oscillators.push(oscillator)
      return {
        set type(value: string) {
          oscillator.type = value
        },
        frequency: {
          set value(hertz: number) {
            oscillator.hertz = hertz
          },
        },
        connect: (gain: { envelope: Envelope }) => {
          envelope = gain.envelope
        },
        start: (at: number) => {
          oscillator.start = at
        },
        stop: (at: number) => {
          oscillator.stop = at
        },
      }
    }
    createGain() {
      const envelope: Envelope = { attackEnd: 0, peak: 0, fadeEnd: 0 }
      return {
        envelope,
        connect: (target: unknown) => {
          envelope.target = target
        },
        gain: {
          value: 1,
          setValueAtTime: () => {},
          linearRampToValueAtTime: (value: number, at: number) => {
            envelope.peak = value
            envelope.attackEnd = at
          },
          exponentialRampToValueAtTime: (_value: number, at: number) => {
            envelope.fadeEnd = at
          },
        },
      }
    }
    createBiquadFilter() {
      const filter = { type: '', hertz: 0 }
      filters.push(filter)
      const node = {
        set type(value: string) {
          filter.type = value
        },
        frequency: {
          set value(hertz: number) {
            filter.hertz = hertz
          },
        },
        connect: (target: unknown) => {
          filterTargets.push(target)
        },
      }
      filterNodes.push(node)
      return node
    }
    createBufferSource() {
      if (sourceFails) {
        throw new Error('lecture impossible')
      }
      const file = { rate: 0, volume: 0, buffer: null as unknown }
      return {
        set buffer(value: unknown) {
          file.buffer = value
        },
        playbackRate: {
          set value(rate: number) {
            file.rate = rate
          },
        },
        connect: (gain: { gain: { value: number } }) => {
          file.volume = gain.gain.value
        },
        start: () => {
          files.push(file)
        },
      }
    }
    decodeAudioData(data: ArrayBuffer) {
      decoded.push(data)
      if (decodeFails) {
        return Promise.reject(new Error('format inconnu'))
      }
      return Promise.resolve({ decodedFrom: data })
    }
  }
  vi.stubGlobal('AudioContext', FakeContext)
  return {
    created,
    oscillators,
    filters,
    files,
    decoded,
    destination,
    filterNodes,
    filterTargets,
    failDecoding() {
      decodeFails = true
    },
    failPlaying() {
      sourceFails = true
    },
  }
}

/** Faux réseau : les fichiers de la version C. */
function fakeFiles(status = 200) {
  const fetchMock = vi.fn((url: string) =>
    Promise.resolve({
      ok: status === 200,
      status,
      arrayBuffer: () => Promise.resolve(new TextEncoder().encode(url).buffer),
    })
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

/** Élément d'une liste, qui doit exister. */
function at<T>(list: T[], index: number): T {
  const item = list[index]
  if (item === undefined) {
    throw new Error(`élément ${index} absent`)
  }
  return item
}

/** Notes jouées : la fréquence de base de chaque note (1er harmonique). */
function fundamentals(oscillators: FakeOscillator[]) {
  const result: number[] = []
  for (let index = 0; index < oscillators.length; index += 3) {
    result.push(at(oscillators, index).hertz)
  }
  return result
}

beforeEach(() => resetSounds())
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('sons : réglages', () => {
  test('activés par défaut, version A par défaut', () => {
    expect(soundsEnabled()).toBe(true)
    expect(DEFAULT_VERSION).toBe('a')
    expect(soundVersion()).toBe('a')
  })

  test('la version choisie sur /demo est gardée ; une valeur inconnue donne A', () => {
    setSoundVersion('b')
    expect(soundVersion()).toBe('b')
    setSoundVersion('c')
    expect(soundVersion()).toBe('c')
    localStorage.setItem('yekola-sons-version', 'z')
    expect(soundVersion()).toBe('a')
  })

  test('sans version précisée, la leçon joue la version choisie', () => {
    const audio = fakeAudio()
    setSoundVersion('b')
    void playSound('correct')
    expect(audio.filters).toHaveLength(1)
    expect(fundamentals(audio.oscillators)).toEqual([880, 1319])
  })

  test('réglage « Sons » coupé : aucun son, pas de contexte, pas de téléchargement', () => {
    const audio = fakeAudio()
    const fetchMock = fakeFiles()
    setSoundsEnabled(false)
    expect(soundsEnabled()).toBe(false)
    for (const version of ['a', 'b', 'c'] as const) {
      void playSound('correct', 0, version)
    }
    expect(audio.created).not.toHaveBeenCalled()
    expect(fetchMock).not.toHaveBeenCalled()
    setSoundsEnabled(true)
    void playSound('correct')
    expect(audio.created).toHaveBeenCalledTimes(1)
  })

  test('navigateur sans Web Audio : rien ne plante, aucune version', async () => {
    vi.stubGlobal('AudioContext', undefined)
    for (const version of ['a', 'b', 'c'] as const) {
      await expect(playSound('done', 0, version)).resolves.toBeUndefined()
    }
  })
})

describe('sons A (marimba) et B (cloche douce)', () => {
  test('le contexte audio n’est créé qu’au premier son, puis réutilisé', () => {
    const audio = fakeAudio()
    expect(audio.created).not.toHaveBeenCalled()
    void playSound('correct', 0, 'a')
    void playSound('wrong', 0, 'b')
    expect(audio.created).toHaveBeenCalledTimes(1)
    // 2 notes × 3 harmoniques, deux fois
    expect(audio.oscillators).toHaveLength(12)
  })

  test('marimba : notes chaudes (do-sol juste, descente grave faux), harmoniques 4× et 10×', () => {
    const audio = fakeAudio()
    void playSound('correct', 0, 'a')
    expect(audio.oscillators.map((o) => o.hertz)).toEqual([523, 2092, 5230, 784, 3136, 7840])
    audio.oscillators.length = 0
    void playSound('wrong', 0, 'a')
    expect(fundamentals(audio.oscillators)).toEqual([294, 233])
    expect(audio.filters).toHaveLength(0)
    for (const oscillator of audio.oscillators) {
      expect(oscillator.target).toBe(audio.destination)
    }
  })

  test('cloche : harmoniques décalées et aigus adoucis par un filtre', () => {
    const audio = fakeAudio()
    void playSound('correct', 0, 'b')
    expect(audio.oscillators.slice(0, 3).map((o) => o.hertz)).toEqual([880, 2429, 4752])
    expect(audio.filters).toEqual([{ type: 'lowpass', hertz: 3500 }])
    // Toutes les notes passent par le filtre, qui va à la sortie
    for (const oscillator of audio.oscillators) {
      expect(oscillator.target).toBe(audio.filterNodes[0])
    }
    expect(audio.filterTargets).toEqual([audio.destination])
    audio.oscillators.length = 0
    void playSound('wrong', 0, 'b')
    expect(fundamentals(audio.oscillators)).toEqual([392, 311])
  })

  test('pas de « bip » : ondes pures, frappe en 5 ms, harmoniques qui s’éteignent avant la note', () => {
    for (const version of ['a', 'b'] as const) {
      const audio = fakeAudio()
      void playSound('correct', 0, version)
      for (const oscillator of audio.oscillators) {
        expect(oscillator.type).toBe('sine')
        expect(oscillator.attackEnd - oscillator.start).toBeCloseTo(0.005)
        expect(oscillator.stop).toBeCloseTo(oscillator.fadeEnd + 0.02)
      }
      const base = at(audio.oscillators, 0)
      const second = at(audio.oscillators, 1)
      const third = at(audio.oscillators, 2)
      expect(second.fadeEnd).toBeLessThan(base.fadeEnd)
      expect(third.fadeEnd).toBeLessThan(second.fadeEnd)
    }
  })

  test('volume doux et le même pour A et B, accord final compris', () => {
    for (const version of ['a', 'b'] as const) {
      const audio = fakeAudio()
      void playSound('done', 0, version)
      expect(audio.oscillators).toHaveLength(27)
      // Chaque note : ses harmoniques ensemble font le volume général
      for (let index = 0; index < 18; index += 3) {
        const note = audio.oscillators.slice(index, index + 3)
        let sum = 0
        for (const oscillator of note) {
          sum += oscillator.peak
        }
        expect(sum).toBeCloseTo(VOLUME)
        expect(at(note, 0).peak).toBeGreaterThan(at(note, 1).peak)
      }
      // Accord : trois notes plus basses, ensemble pas plus de 1,4 fois le volume
      let chord = 0
      for (const oscillator of audio.oscillators.slice(18)) {
        chord += oscillator.peak
      }
      expect(chord).toBeCloseTo(VOLUME * 0.45 * 3)
      expect(chord).toBeLessThanOrEqual(VOLUME * 1.4)
    }
    expect(VOLUME).toBeLessThanOrEqual(0.15)
  })

  test('victoire longue (plus d’1,2 s), « juste » court (moins de 0,7 s)', () => {
    for (const version of ['a', 'b'] as const) {
      const audio = fakeAudio()
      void playSound('done', 0, version)
      expect(Math.max(...audio.oscillators.map((o) => o.stop))).toBeGreaterThan(1.2)
      audio.oscillators.length = 0
      void playSound('correct', 0, version)
      expect(Math.max(...audio.oscillators.map((o) => o.stop))).toBeLessThan(0.7)
    }
  })

  test('combo : « juste » monte d’un ton par pas, harmoniques comprises', () => {
    const audio = fakeAudio()
    void playSound('correct', 3, 'a')
    expect(at(audio.oscillators, 0).hertz).toBe(Math.round(523 * Math.SQRT2))
    expect(at(audio.oscillators, 1).hertz).toBe(Math.round(523 * Math.SQRT2 * 4))
    expect(pitchFactor(1)).toBeCloseTo(1.1225, 3)
    expect(pitchFactor(6)).toBeCloseTo(2, 5)
  })

  test('synthFrequencies donne exactement les notes jouées (A et B, avec combo)', () => {
    for (const version of ['a', 'b'] as const) {
      for (const step of [0, 2]) {
        const audio = fakeAudio()
        void playSound('done', step, version)
        expect(audio.oscillators.map((o) => o.hertz)).toEqual(
          synthFrequencies('done', step, version)
        )
      }
    }
    expect(synthFrequencies('correct')).toEqual(synthFrequencies('correct', 0, 'a'))
  })
})

describe('sons C (fichiers libres de droits)', () => {
  test('rien n’est téléchargé avant le premier son ; puis les 3 fichiers, une seule fois', async () => {
    const audio = fakeAudio()
    const fetchMock = fakeFiles()
    expect(fetchMock).not.toHaveBeenCalled()
    await playSound('correct', 0, 'c')
    expect(fetchMock.mock.calls.map((call) => call[0]).sort()).toEqual(
      ['/sounds/correct.ogg', '/sounds/done.ogg', '/sounds/wrong.ogg'].sort()
    )
    await playSound('wrong', 0, 'c')
    await playSound('correct', 0, 'c')
    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(audio.decoded).toHaveLength(3)
    expect(audio.oscillators).toHaveLength(0)
    expect(SOUND_FILES.correct).toBe('/sounds/correct.ogg')
  })

  test('joue le bon fichier, au volume doux commun, plus haut avec le combo', async () => {
    const audio = fakeAudio()
    fakeFiles()
    await playSound('wrong', 0, 'c')
    await playSound('correct', 2, 'c')
    expect(audio.files).toHaveLength(2)
    const wrong = at(audio.files, 0)
    const correct = at(audio.files, 1)
    expect(wrong.buffer).toEqual({
      decodedFrom: new TextEncoder().encode('/sounds/wrong.ogg').buffer,
    })
    expect(wrong.rate).toBe(1)
    expect(wrong.volume).toBe(VOLUME)
    expect(correct.buffer).toEqual({
      decodedFrom: new TextEncoder().encode('/sounds/correct.ogg').buffer,
    })
    expect(correct.rate).toBeCloseTo(pitchFactor(2))
  })

  test('fichier introuvable : on joue la version A à la place', async () => {
    const audio = fakeAudio()
    fakeFiles(404)
    await playSound('correct', 1, 'c')
    expect(audio.files).toHaveLength(0)
    expect(audio.oscillators.map((o) => o.hertz)).toEqual(synthFrequencies('correct', 1, 'a'))
  })

  test('pas de réseau ou format illisible : version A', async () => {
    const offline = fakeAudio()
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('hors ligne')))
    )
    await playSound('wrong', 0, 'c')
    expect(fundamentals(offline.oscillators)).toEqual([294, 233])

    resetSounds()
    const unreadable = fakeAudio()
    unreadable.failDecoding()
    fakeFiles()
    await playSound('done', 0, 'c')
    expect(unreadable.files).toHaveLength(0)
    expect(unreadable.oscillators).toHaveLength(27)
  })

  test('lecture du fichier impossible : la leçon continue sans erreur', async () => {
    const audio = fakeAudio()
    audio.failPlaying()
    fakeFiles()
    await expect(playSound('correct', 0, 'c')).resolves.toBeUndefined()
  })

  test('premier chargement trop lent : version A, puis le fichier les fois suivantes', async () => {
    const audio = fakeAudio()
    fakeFiles()
    let now = 1000
    vi.spyOn(performance, 'now').mockImplementation(() => {
      const value = now
      now += FILE_WAIT_MS + 1
      return value
    })
    await playSound('correct', 0, 'c')
    expect(audio.files).toHaveLength(0)
    expect(audio.oscillators).toHaveLength(6)
    expect(FILE_WAIT_MS).toBeLessThanOrEqual(500)

    vi.spyOn(performance, 'now').mockReturnValue(5000)
    await playSound('correct', 0, 'c')
    expect(audio.files).toHaveLength(1)
  })

  test('chargement juste dans le délai : le fichier est joué', async () => {
    const audio = fakeAudio()
    fakeFiles()
    let now = 1000
    vi.spyOn(performance, 'now').mockImplementation(() => {
      const value = now
      now += FILE_WAIT_MS
      return value
    })
    await playSound('correct', 0, 'c')
    expect(audio.files).toHaveLength(1)
  })
})
