import { describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import {
  COMBO_HOT,
  COMBO_MIN,
  comboTier,
  correctMessage,
  MAX_PITCH_STEPS,
  pitchStep,
} from './combo.ts'
import { LessonProgressBar } from '../components/lesson/effects.tsx'

describe('combo de bonnes réponses', () => {
  test('paliers : bleu sous 3, jaune de 3 à 4, orange dès 5', () => {
    expect(COMBO_MIN).toBe(3)
    expect(COMBO_HOT).toBe(5)
    expect(comboTier(0)).toBe(0)
    expect(comboTier(2)).toBe(0)
    expect(comboTier(3)).toBe(1)
    expect(comboTier(4)).toBe(1)
    expect(comboTier(5)).toBe(2)
    expect(comboTier(12)).toBe(2)
  })

  test('les messages montent de niveau avec le combo et changent d’une réponse à l’autre', () => {
    expect(correctMessage(1, 0)).toBe('lesson.correct.0')
    expect(correctMessage(2, 1)).toBe('lesson.correct.1')
    expect(correctMessage(2, 5)).toBe('lesson.correct.1')
    expect(correctMessage(3, 0)).toBe('lesson.combo.warm.0')
    expect(correctMessage(4, 4)).toBe('lesson.combo.warm.1')
    expect(correctMessage(5, 2)).toBe('lesson.combo.hot.2')
    expect(correctMessage(9, 3)).toBe('lesson.combo.hot.0')
  })

  test('hauteur du son : départ à 0, un pas par bonne réponse de suite, plafonnée', () => {
    expect(pitchStep(0)).toBe(0)
    expect(pitchStep(1)).toBe(0)
    expect(pitchStep(2)).toBe(1)
    expect(pitchStep(4)).toBe(3)
    expect(pitchStep(MAX_PITCH_STEPS + 1)).toBe(MAX_PITCH_STEPS)
    expect(pitchStep(40)).toBe(MAX_PITCH_STEPS)
  })

  test('barre d’avancement : palier et reflet', () => {
    const { rerender } = render(
      <LessonProgressBar percent={40} label="Avancement" tier={2} shine={0} />
    )
    const bar = screen.getByRole('progressbar', { name: 'Avancement' })
    expect(bar).toHaveAttribute('data-tier', '2')
    expect(bar).toHaveAttribute('aria-valuenow', '40')
    expect(bar.querySelector('.progress-shine')).toBeNull()
    rerender(<LessonProgressBar percent={60} label="Avancement" tier={1} shine={3} />)
    expect(bar).toHaveAttribute('data-tier', '1')
    expect(bar.querySelectorAll('.progress-shine')).toHaveLength(1)
  })
})
