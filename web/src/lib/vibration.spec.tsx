import { afterEach, describe, expect, test } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import {
  canVibrate,
  PATTERNS,
  setVibrationsEnabled,
  useVibrationsEnabled,
  vibrate,
  vibrationsEnabled,
} from './vibration.ts'
import { fakeVibrate, removeVibrate } from '../test/vibrate.ts'

function total(pattern: number[]) {
  let sum = 0
  for (const duration of pattern) {
    sum += duration
  }
  return sum
}

afterEach(() => {
  removeVibrate()
})

describe('vibrations', () => {
  test('iPhone (pas de navigator.vibrate) : rien ne se passe, rien ne plante', () => {
    expect(canVibrate()).toBe(false)
    expect(() => vibrate('correct')).not.toThrow()
  })

  test('Android : courte sur une bonne réponse, plus longue en fin de leçon', () => {
    const spy = fakeVibrate()
    expect(canVibrate()).toBe(true)
    vibrate('correct')
    vibrate('done')
    expect(spy.mock.calls).toEqual([[PATTERNS.correct], [PATTERNS.done]])
    expect(total(PATTERNS.correct)).toBeLessThanOrEqual(40)
    expect(total(PATTERNS.done)).toBeGreaterThan(total(PATTERNS.correct) * 5)
  })

  test('réglage « Vibrations » : activé par défaut, coupé = aucune vibration', () => {
    const spy = fakeVibrate()
    expect(vibrationsEnabled()).toBe(true)
    setVibrationsEnabled(false)
    expect(vibrationsEnabled()).toBe(false)
    vibrate('done')
    expect(spy).not.toHaveBeenCalled()
    setVibrationsEnabled(true)
    vibrate('done')
    expect(spy).toHaveBeenCalledTimes(1)
  })

  test('vibration refusée par le navigateur : la leçon continue', () => {
    Object.defineProperty(navigator, 'vibrate', {
      value: () => {
        throw new Error('refusé')
      },
      configurable: true,
    })
    expect(() => vibrate('correct')).not.toThrow()
  })

  test('le réglage est suivi en direct', () => {
    const { result } = renderHook(() => useVibrationsEnabled())
    expect(result.current).toBe(true)
    act(() => setVibrationsEnabled(false))
    expect(result.current).toBe(false)
  })
})
