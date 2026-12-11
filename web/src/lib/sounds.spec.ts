import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { playSound, resetSounds, setSoundsEnabled, soundsEnabled, VOLUME } from './sounds.ts'

/** Faux Web Audio : compte les notes et garde les volumes demandés. */
function fakeAudio() {
  const created = vi.fn()
  const volumes: number[] = []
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
        frequency: { value: 0 },
        connect: () => {},
        start: () => {},
        stop: () => {},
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
    expect(audio.notes).toBe(8)
  })

  test('volume doux', () => {
    const audio = fakeAudio()
    playSound('done')
    expect(audio.volumes.length).toBeGreaterThan(0)
    for (const volume of audio.volumes) {
      expect(volume).toBe(VOLUME)
    }
    expect(VOLUME).toBeLessThanOrEqual(0.15)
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
