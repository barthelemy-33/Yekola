import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import {
  pitchFactor,
  playSound,
  resetSounds,
  setSoundsEnabled,
  soundsEnabled,
  VOLUME,
} from './sounds.ts'

/** Faux Web Audio : compte les notes, garde les volumes, fréquences et fins. */
function fakeAudio() {
  const created = vi.fn()
  const volumes: number[] = []
  const frequencies: number[] = []
  const stops: number[] = []
  let notes = 0
  class FakeContext {
    currentTime = 0
    destination = {}
    constructor() {
      created()
    }
    createOscillator() {
      notes++
      return {
        type: '',
        frequency: {
          set value(hertz: number) {
            frequencies.push(hertz)
          },
        },
        connect: () => {},
        start: () => {},
        stop: (at: number) => stops.push(at),
      }
    }
    createGain() {
      return {
        gain: {
          setValueAtTime: () => {},
          linearRampToValueAtTime: (value: number) => volumes.push(value),
          exponentialRampToValueAtTime: () => {},
        },
        connect: () => {},
      }
    }
  }
  vi.stubGlobal('AudioContext', FakeContext)
  return {
    created,
    volumes,
    frequencies,
    stops,
    get notes() {
      return notes
    },
  }
}

beforeEach(() => resetSounds())
afterEach(() => vi.unstubAllGlobals())

describe('sons', () => {
  test('activés par défaut', () => {
    expect(soundsEnabled()).toBe(true)
  })

  test('le contexte audio n’est créé qu’au premier son, puis réutilisé', () => {
    const audio = fakeAudio()
    expect(audio.created).not.toHaveBeenCalled()
    playSound('correct')
    playSound('wrong')
    expect(audio.created).toHaveBeenCalledTimes(1)
    expect(audio.notes).toBe(4)
    playSound('done')
    expect(audio.notes).toBe(13)
  })

  test('volume doux, même pour l’accord final (3 notes ensemble)', () => {
    const audio = fakeAudio()
    playSound('done')
    expect(audio.volumes).toHaveLength(9)
    for (const volume of audio.volumes) {
      expect(volume).toBeLessThanOrEqual(VOLUME)
    }
    // Accord : trois notes plus basses, ensemble pas plus de 1,4 fois le volume
    const chord = audio.volumes.slice(-3)
    let sum = 0
    for (const volume of chord) {
      expect(volume).toBeCloseTo(VOLUME * 0.45)
      sum += volume
    }
    expect(sum).toBeLessThanOrEqual(VOLUME * 1.4)
    expect(VOLUME).toBeLessThanOrEqual(0.15)
  })

  test('son de victoire plus long (plus d’une seconde) que « juste »', () => {
    const audio = fakeAudio()
    playSound('done')
    expect(Math.max(...audio.stops)).toBeGreaterThan(1.2)
    audio.stops.length = 0
    playSound('correct')
    expect(Math.max(...audio.stops)).toBeLessThan(0.3)
  })

  test('combo : « juste » monte d’un ton par pas', () => {
    const audio = fakeAudio()
    playSound('correct')
    playSound('correct', 1)
    playSound('correct', 3)
    expect(audio.frequencies).toEqual([
      784,
      1175,
      Math.round(784 * pitchFactor(1)),
      Math.round(1175 * pitchFactor(1)),
      Math.round(784 * pitchFactor(3)),
      Math.round(1175 * pitchFactor(3)),
    ])
    expect(pitchFactor(1)).toBeCloseTo(1.1225, 3)
    expect(pitchFactor(6)).toBeCloseTo(2, 5)
  })

  test('réglage « Sons » coupé : aucun son, pas de contexte audio', () => {
    const audio = fakeAudio()
    setSoundsEnabled(false)
    expect(soundsEnabled()).toBe(false)
    playSound('correct')
    expect(audio.created).not.toHaveBeenCalled()
    setSoundsEnabled(true)
    playSound('correct')
    expect(audio.created).toHaveBeenCalledTimes(1)
  })

  test('navigateur sans Web Audio : rien ne plante', () => {
    vi.stubGlobal('AudioContext', undefined)
    expect(() => playSound('correct')).not.toThrow()
  })
})
