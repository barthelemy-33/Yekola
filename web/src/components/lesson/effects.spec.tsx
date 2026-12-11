import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import {
  CONFETTI_COUNT,
  Confetti,
  LIGHT_RAYS,
  LightBurst,
  MAX_PIECES,
  ScoreDigits,
  StarBurst,
  STARS,
} from './effects.tsx'
import { ENTER_DELAY_MS, QuestionView } from './question_view.tsx'
import { LessonStepView } from './lesson_step.tsx'
import { FeedbackBar } from './feedback_bar.tsx'
import { storeEffects } from '../../lib/motion.ts'
import { setMedia } from '../../test/media.ts'
import { renderWithProviders } from '../../test/render.tsx'
import type { QuizQuestion } from '../../lib/types.ts'

const question: QuizQuestion = {
  id: 1,
  question: 'Quelle balise ?',
  position: 1,
  options: [
    { id: 10, label: '<p>' },
    { id: 11, label: '<h1>' },
    { id: 12, label: '<a>' },
  ],
}

function distance(star: { dx: number; dy: number }) {
  return Math.hypot(star.dx, star.dy)
}

describe('effets : étoiles, confettis, lumière', () => {
  test('12 étoiles : 6 proches, 6 plus loin, entre les premières', () => {
    render(<StarBurst />)
    const burst = screen.getByTestId('star-burst')
    expect(burst.children).toHaveLength(12)
    expect(burst.querySelectorAll('.burst-star-outer')).toHaveLength(6)
    expect(burst).toHaveAttribute('aria-hidden', 'true')
    for (const star of STARS) {
      if (star.outer) {
        expect(distance(star)).toBeCloseTo(48, 0)
      } else {
        expect(distance(star)).toBeCloseTo(30, 0)
      }
    }
    // Première étoile en haut, première du 2e cercle décalée de 30°
    expect(STARS[0]).toEqual({ dx: 0, dy: -30, outer: false })
    expect(STARS[6]).toEqual({ dx: 24, dy: -42, outer: true })
  })

  test('36 confettis : jamais plus d’une quarantaine d’éléments à la fois', () => {
    render(<Confetti />)
    expect(screen.getByTestId('confetti').children).toHaveLength(36)
    expect(CONFETTI_COUNT).toBeLessThanOrEqual(MAX_PIECES)
    expect(STARS.length).toBeLessThanOrEqual(MAX_PIECES)
    expect(LIGHT_RAYS + 1).toBeLessThanOrEqual(MAX_PIECES)
    expect(MAX_PIECES).toBe(40)
  })

  test('éclat de lumière : un halo et 10 rayons répartis en cercle', () => {
    render(<LightBurst />)
    const burst = screen.getByTestId('light-burst')
    expect(burst).toHaveAttribute('aria-hidden', 'true')
    expect(burst.querySelectorAll('.light-glow')).toHaveLength(1)
    const rays = burst.querySelectorAll<HTMLElement>('.light-ray')
    expect(rays).toHaveLength(10)
    expect(rays[1]?.style.getPropertyValue('--angle')).toBe('36deg')
  })

  test('moins de mouvement (téléphone ou réglage) : ni étoiles, ni confettis, ni lumière', () => {
    setMedia('(prefers-reduced-motion: reduce)', true)
    const phone = render(
      <>
        <StarBurst />
        <Confetti />
        <LightBurst />
      </>
    )
    expect(phone.container).toBeEmptyDOMElement()
    phone.unmount()

    setMedia('(prefers-reduced-motion: reduce)', false)
    storeEffects('reduced')
    const setting = render(
      <>
        <StarBurst />
        <Confetti />
        <LightBurst />
      </>
    )
    expect(setting.container).toBeEmptyDOMElement()
  })

  test('chiffres du score : seul le chiffre qui change est recréé (il saute)', () => {
    const { container, rerender } = render(<ScoreDigits value={80} />)
    const [eight, zero] = container.querySelectorAll('.score-digit')
    expect(container.textContent).toBe('80')
    rerender(<ScoreDigits value={81} />)
    const [eightAfter, one] = container.querySelectorAll('.score-digit')
    expect(eightAfter).toBe(eight)
    expect(one).not.toBe(zero)
    expect(one?.textContent).toBe('1')
    rerender(<ScoreDigits value={100} />)
    expect(container.querySelectorAll('.score-digit')).toHaveLength(3)
    expect(container.textContent).toBe('100')
  })

  test('CSS : « Effets : réduits » coupe toutes les animations, comme le téléphone', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8')
    const start = css.indexOf(":root[data-effects='reduced'] *,")
    expect(start).toBeGreaterThan(-1)
    const block = css.slice(start, css.indexOf('}', start))
    expect(block).toMatch(/animation:\s*none !important/)
    expect(block).toMatch(/transition:\s*none !important/)
  })
})

describe('effets : entrées et retours de la leçon', () => {
  test('les réponses entrent l’une après l’autre (70 ms d’écart)', () => {
    renderWithProviders(
      <QuestionView question={question} selected={11} checked={null} onSelect={() => {}} />
    )
    const buttons = screen.getAllByRole('button')
    expect(ENTER_DELAY_MS).toBe(70)
    const delays = []
    for (const button of buttons) {
      expect(button).toHaveClass('answer-enter')
      delays.push(button.style.animationDelay)
    }
    expect(delays).toEqual(['0ms', '70ms', '140ms'])
  })

  test('après la correction : la bonne grossit, la fausse tremble, sans décalage', () => {
    renderWithProviders(
      <QuestionView
        question={question}
        selected={10}
        checked={{ optionId: 10, correct: false, correctOptionId: 11 }}
        onSelect={() => {}}
      />
    )
    const [wrong, right, other] = screen.getAllByRole('button')
    expect(wrong).toHaveClass('answer-shake')
    expect(right).not.toHaveClass('answer-bounce')
    expect(other).not.toHaveClass('answer-enter')
    for (const button of screen.getAllByRole('button')) {
      expect(button.style.animationDelay).toBe('')
      expect(button).not.toHaveClass('answer-enter')
    }
  })

  test('bonne réponse choisie : elle grossit puis se calme', () => {
    renderWithProviders(
      <QuestionView
        question={question}
        selected={11}
        checked={{ optionId: 11, correct: true, correctOptionId: 11 }}
        onSelect={() => {}}
      />
    )
    expect(screen.getAllByRole('button')[1]).toHaveClass('answer-bounce')
  })

  test('une étape arrive en glissant', () => {
    const { container } = renderWithProviders(
      <LessonStepView
        step={{
          position: 1,
          type: 'explication',
          content: 'Bonjour',
          code: null,
          codeLanguage: null,
        }}
      />
    )
    expect(container.firstElementChild).toHaveClass('step-enter')
  })

  test('barre verte : rebond élastique ; barre rouge : glisse simplement', () => {
    const props = {
      count: 0,
      streak: 0,
      correctLabel: '<h1>',
      explanation: 'Car.',
      onContinue: () => {},
    }
    const right = renderWithProviders(<FeedbackBar correct {...props} />)
    expect(screen.getByRole('status')).toHaveClass('feedback-spring')
    expect(screen.getByRole('status')).not.toHaveClass('feedback-bar')
    right.unmount()
    renderWithProviders(<FeedbackBar correct={false} {...props} />)
    expect(screen.getByRole('status')).toHaveClass('feedback-bar')
  })
})
