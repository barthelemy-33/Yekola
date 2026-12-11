import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import {
  pitchFactor,
  playSound,
  resetSounds,
  setSoundsEnabled,
  soundsEnabled,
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

/** Faux Web Audio : garde chaque oscillateur et chaque filtre. */
function fakeAudio() {
  resetSounds()
  const created = vi.fn()
  const oscillators: FakeOscillator[] = []
  const filters: { type: string; hertz: number }[] = []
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
  }
  vi.stubGlobal('AudioContext', FakeContext)
  return {
    created,
    oscillators,
    filters,
    destination,
    filterNodes,
    filterTargets,
  }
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

describe('sons', () => {
  test('activés par défaut ; réglage « Sons » coupé : aucun son, pas de contexte', () => {
    const audio = fakeAudio()
    expect(soundsEnabled()).toBe(true)
    setSoundsEnabled(false)
    expect(soundsEnabled()).toBe(false)
    playSound('correct')
    playSound('done')
    expect(audio.created).not.toHaveBeenCalled()
    setSoundsEnabled(true)
    playSound('correct')
    expect(audio.created).toHaveBeenCalledTimes(1)
  })

  test('navigateur sans Web Audio : rien ne plante', () => {
    vi.stubGlobal('AudioContext', undefined)
    expect(() => playSound('done')).not.toThrow()
  })

  test('le contexte audio n’est créé qu’au premier son, puis réutilisé', () => {
    const audio = fakeAudio()
    expect(audio.created).not.toHaveBeenCalled()
    playSound('correct')
    playSound('wrong')
    expect(audio.created).toHaveBeenCalledTimes(1)
    // 2 notes × 3 harmoniques, deux fois
    expect(audio.oscillators).toHaveLength(12)
  })

  test('bonne réponse au marimba : do puis sol, harmoniques 4× et 10×, sans filtre', () => {
    const audio = fakeAudio()
    playSound('correct')
    expect(audio.oscillators.map((o) => o.hertz)).toEqual([523, 2092, 5230, 784, 3136, 7840])
    expect(audio.filters).toHaveLength(0)
    for (const oscillator of audio.oscillators) {
      expect(oscillator.target).toBe(audio.destination)
    }
  })

  test('mauvaise réponse en cloche douce : notes qui descendent, aigus adoucis', () => {
    const audio = fakeAudio()
    playSound('wrong')
    expect(audio.oscillators.slice(0, 3).map((o) => o.hertz)).toEqual([392, 1082, 2117])
    expect(fundamentals(audio.oscillators)).toEqual([392, 311])
    expect(audio.filters).toEqual([{ type: 'lowpass', hertz: 3500 }])
    // Toutes les notes passent par le filtre, qui va à la sortie
    for (const oscillator of audio.oscillators) {
      expect(oscillator.target).toBe(audio.filterNodes[0])
    }
    expect(audio.filterTargets).toEqual([audio.destination])
  })

  test('victoire au marimba : arpège qui monte, reprise, accord final', () => {
    const audio = fakeAudio()
    playSound('done')
    expect(fundamentals(audio.oscillators)).toEqual([
      523, 659, 784, 1047, 784, 1047, 1047, 784, 523,
    ])
    expect(audio.oscillators.slice(0, 3).map((o) => o.hertz)).toEqual([523, 2092, 5230])
    expect(audio.filters).toHaveLength(0)
  })

  test('pas de « bip » : ondes pures, frappe en 5 ms, harmoniques qui s’éteignent avant la note', () => {
    for (const sound of ['correct', 'wrong'] as const) {
      const audio = fakeAudio()
      playSound(sound)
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

  test('volume doux, le même pour chaque son, accord final compris', () => {
    for (const sound of ['correct', 'wrong'] as const) {
      const audio = fakeAudio()
      playSound(sound)
      for (let index = 0; index < 6; index += 3) {
        const note = audio.oscillators.slice(index, index + 3)
        let sum = 0
        for (const oscillator of note) {
          sum += oscillator.peak
        }
        expect(sum).toBeCloseTo(VOLUME)
        expect(at(note, 0).peak).toBeGreaterThan(at(note, 1).peak)
      }
    }
    const audio = fakeAudio()
    playSound('done')
    expect(audio.oscillators).toHaveLength(27)
    // Accord : trois notes plus basses, ensemble pas plus de 1,4 fois le volume
    let chord = 0
    for (const oscillator of audio.oscillators.slice(18)) {
      chord += oscillator.peak
    }
    expect(chord).toBeCloseTo(VOLUME * 0.45 * 3)
    expect(chord).toBeLessThanOrEqual(VOLUME * 1.4)
    expect(VOLUME).toBeLessThanOrEqual(0.15)
  })

  test('victoire longue (plus d’1,2 s), « juste » court (moins de 0,5 s)', () => {
    const audio = fakeAudio()
    playSound('done')
    expect(Math.max(...audio.oscillators.map((o) => o.stop))).toBeGreaterThan(1.2)
    audio.oscillators.length = 0
    playSound('correct')
    expect(Math.max(...audio.oscillators.map((o) => o.stop))).toBeLessThan(0.5)
  })

  test('combo : « juste » monte d’un ton par pas, harmoniques comprises', () => {
    const audio = fakeAudio()
    playSound('correct', 3)
    expect(at(audio.oscillators, 0).hertz).toBe(Math.round(523 * Math.SQRT2))
    expect(at(audio.oscillators, 1).hertz).toBe(Math.round(523 * Math.SQRT2 * 4))
    expect(pitchFactor(1)).toBeCloseTo(1.1225, 3)
    expect(pitchFactor(6)).toBeCloseTo(2, 5)
  })

  test('synthFrequencies donne exactement les notes jouées (avec combo)', () => {
    for (const sound of ['correct', 'wrong', 'done'] as const) {
      for (const step of [0, 2]) {
        const audio = fakeAudio()
        playSound(sound, step)
        expect(audio.oscillators.map((o) => o.hertz)).toEqual(synthFrequencies(sound, step))
      }
    }
  })
})
