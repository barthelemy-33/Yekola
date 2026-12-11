import { afterEach, describe, expect, test, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { SEQUENCE, SoundLab } from './sound_lab.tsx'
import { soundVersion } from '../../lib/sounds.ts'

const played = vi.hoisted(() => [] as unknown[][])

vi.mock('../../lib/sounds.ts', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../lib/sounds.ts')>()
  return {
    ...original,
    playSound: (...args: unknown[]) => {
      played.push(args)
      return Promise.resolve()
    },
  }
})

afterEach(() => {
  played.length = 0
  vi.useRealTimers()
})

describe('page Démo : section « Sons »', () => {
  test('chaque case joue son son, dans sa version, sans combo', () => {
    render(<SoundLab />)
    fireEvent.click(screen.getByRole('button', { name: 'Écouter : Bonne réponse, version A' }))
    fireEvent.click(screen.getByRole('button', { name: 'Écouter : Mauvaise réponse, version B' }))
    fireEvent.click(screen.getByRole('button', { name: 'Écouter : Leçon terminée, version C' }))
    expect(played).toEqual([
      ['correct', 0, 'a'],
      ['wrong', 0, 'b'],
      ['done', 0, 'c'],
    ])
    expect(screen.getAllByRole('button', { name: /^Écouter/ })).toHaveLength(9)
  })

  test('boutons « combo 1 à 6 » : bonne réponse, un ton plus haut par pas', () => {
    render(<SoundLab />)
    for (const step of [1, 6]) {
      fireEvent.click(screen.getByRole('button', { name: `Combo ${step}, version B` }))
    }
    expect(played).toEqual([
      ['correct', 1, 'b'],
      ['correct', 6, 'b'],
    ])
    expect(screen.getAllByRole('button', { name: /^Combo/ })).toHaveLength(18)
  })

  test('« Enchaîner » : 3 justes qui montent, 1 faux, puis la victoire', () => {
    vi.useFakeTimers()
    render(<SoundLab />)
    fireEvent.click(screen.getByRole('button', { name: 'Enchaîner, version C' }))
    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(played).toEqual([
      ['correct', 0, 'c'],
      ['correct', 1, 'c'],
      ['correct', 2, 'c'],
      ['wrong', 0, 'c'],
      ['done', 0, 'c'],
    ])
    // Sons espacés : chacun a le temps de finir
    for (let index = 1; index < SEQUENCE.length; index++) {
      const gap = (SEQUENCE[index]?.at ?? 0) - (SEQUENCE[index - 1]?.at ?? 0)
      expect(gap).toBeGreaterThanOrEqual(800)
    }
  })

  test('« Enchaîner » relancé : la série précédente s’arrête', () => {
    vi.useFakeTimers()
    render(<SoundLab />)
    fireEvent.click(screen.getByRole('button', { name: 'Enchaîner, version A' }))
    act(() => {
      vi.advanceTimersByTime(100)
    })
    fireEvent.click(screen.getByRole('button', { name: 'Enchaîner, version B' }))
    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(played.filter((args) => args[2] === 'a')).toHaveLength(1)
    expect(played.filter((args) => args[2] === 'b')).toHaveLength(5)
  })

  test('quitter la page arrête la série en cours', () => {
    vi.useFakeTimers()
    const { unmount } = render(<SoundLab />)
    fireEvent.click(screen.getByRole('button', { name: 'Enchaîner, version A' }))
    unmount()
    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(played).toEqual([])
  })

  test('choisir la version jouée dans les leçons (gardée sur l’appareil)', () => {
    render(<SoundLab />)
    const choiceB = screen.getByRole('button', { name: 'B · cloche douce' })
    expect(screen.getByRole('button', { name: 'A · marimba' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    fireEvent.click(choiceB)
    expect(choiceB).toHaveAttribute('aria-pressed', 'true')
    expect(soundVersion()).toBe('b')
  })
})
