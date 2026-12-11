import { afterEach, describe, expect, test, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import {
  applyEffects,
  EFFECTS_KEY,
  prefersReducedMotion,
  readEffects,
  REDUCED_MOTION_QUERY,
  storeEffects,
  useEffectsChoice,
  useReducedMotion,
} from './motion.ts'
import { setMedia } from '../test/media.ts'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('réglage « Effets »', () => {
  test('normal par défaut : rien sur <html>, animations permises', () => {
    expect(readEffects()).toBe('normal')
    expect(prefersReducedMotion()).toBe(false)
    expect(document.documentElement).not.toHaveAttribute('data-effects')
  })

  test('« Réduits » : gardé sur l’appareil, posé sur <html>, plus d’animation', () => {
    storeEffects('reduced')
    expect(localStorage.getItem(EFFECTS_KEY)).toBe('reduced')
    expect(readEffects()).toBe('reduced')
    expect(document.documentElement).toHaveAttribute('data-effects', 'reduced')
    expect(prefersReducedMotion()).toBe(true)

    storeEffects('normal')
    expect(readEffects()).toBe('normal')
    expect(document.documentElement).not.toHaveAttribute('data-effects')
    expect(prefersReducedMotion()).toBe(false)
  })

  test('au démarrage : le choix gardé est reposé sur <html>', () => {
    localStorage.setItem(EFFECTS_KEY, 'reduced')
    applyEffects(readEffects())
    expect(document.documentElement).toHaveAttribute('data-effects', 'reduced')
    localStorage.setItem(EFFECTS_KEY, 'n’importe quoi')
    expect(readEffects()).toBe('normal')
  })

  test('téléphone qui demande moins de mouvement : animations coupées aussi', () => {
    setMedia(REDUCED_MOTION_QUERY, true)
    expect(prefersReducedMotion()).toBe(true)
  })

  test('les composants suivent le réglage en direct', () => {
    const choice = renderHook(() => useEffectsChoice())
    const reduced = renderHook(() => useReducedMotion())
    expect(choice.result.current).toBe('normal')
    expect(reduced.result.current).toBe(false)
    act(() => storeEffects('reduced'))
    expect(choice.result.current).toBe('reduced')
    expect(reduced.result.current).toBe(true)
    act(() => storeEffects('normal'))
    expect(reduced.result.current).toBe(false)
    act(() => setMedia(REDUCED_MOTION_QUERY, true))
    expect(reduced.result.current).toBe(true)
  })

  test('stockage refusé : le choix vaut quand même pour cette visite', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('refusé')
    })
    storeEffects('reduced')
    expect(prefersReducedMotion()).toBe(true)
    expect(document.documentElement).toHaveAttribute('data-effects', 'reduced')
  })
})
