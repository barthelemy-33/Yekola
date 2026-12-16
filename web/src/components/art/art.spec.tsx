import { describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { renderWithProviders, makeUser } from '../../test/render.tsx'
import { EndScreen } from '../lesson/end_screen.tsx'
import { IconStreak } from '../icons.tsx'
import { StreakCard, StreakChip } from '../streak_card.tsx'
import { NoConnection } from '../no_connection.tsx'
import { NotFound } from '../../pages/not_found.tsx'
import { CourseList } from '../course_list.tsx'
import { ResultPanel } from '../exercise/result_panel.tsx'
import type { Exercise, ExerciseResult } from '../../lib/exercises.ts'
import { LessonRetryArt, LessonVictoryArt } from './lesson_end_art.tsx'
import { LevelUpArt } from './level_up_art.tsx'
import { EmptyArt, ErrorArt, NoConnectionArt, NotFoundArt } from './state_art.tsx'
import type { QuizResult } from '../../lib/types.ts'

/** Couleurs d'erreur de la palette : jamais dans un dessin (section 14). */
const REDS = ['#C62828', '#c62828', '#FF7A7A', '#ff7a7a', 'var(--yk-error)']

function result(overrides: Partial<QuizResult> = {}): QuizResult {
  return {
    passed: true,
    score: 100,
    passScore: 80,
    correctCount: 3,
    total: 3,
    results: [],
    progress: { attempts: 1, bestScore: 100, completedAt: '2026-12-14T10:00:00.000Z' },
    next: null,
    courseCompleted: false,
    unlocked: null,
    rewards: null,
    ...overrides,
  }
}

function renderEnd(quiz: QuizResult) {
  return renderWithProviders(
    <MemoryRouter>
      <EndScreen
        result={quiz}
        courseSlug="html"
        questions={[]}
        firstAnswers={{}}
        retrying={false}
        onRetry={() => {}}
        onReread={() => {}}
      />
    </MemoryRouter>,
    { user: makeUser() }
  )
}

const EXERCISE: Exercise = {
  id: 9,
  title: 'Ta première page',
  instructions: 'Écris un titre.',
  language: 'html',
  starterCode: '',
  previewHtml: null,
  passScore: 70,
  checklist: [{ label: 'Un titre' }],
  course: { slug: 'html', title: 'HTML' },
  level: { difficulty: 'debutant', title: 'Débutant', validated: false, validationMethod: null },
  progress: null,
}

function exerciseResult(passed: boolean): ExerciseResult {
  let score = 0
  if (passed) {
    score = 100
  }
  return {
    passed,
    score,
    passScore: 70,
    passedCount: 0,
    total: 1,
    results: [{ label: 'Un titre', passed }],
    error: null,
    progress: { attempts: 1, bestScore: score, completedAt: null },
    level: { validated: passed, validationMethod: null },
    next: null,
    courseCompleted: false,
    levelUnlocked: null,
    rewards: null,
  }
}

function renderExerciseResult(passed: boolean) {
  return renderWithProviders(
    <MemoryRouter>
      <ResultPanel exercise={EXERCISE} result={exerciseResult(passed)} onRetry={() => {}} />
    </MemoryRouter>,
    { user: makeUser() }
  )
}

describe('illustrations : où elles s’affichent', () => {
  test('fin de niveau réussie : les marches ; ratée : « on recommence »', () => {
    const { unmount } = renderExerciseResult(true)
    expect(screen.getByTestId('level-up-art')).toBeInTheDocument()
    expect(screen.queryByTestId('retry-art')).toBeNull()
    unmount()
    renderExerciseResult(false)
    expect(screen.getByTestId('retry-art')).toBeInTheDocument()
    expect(screen.queryByTestId('level-up-art')).toBeNull()
  })

  test('fin de leçon réussie : la victoire ; ratée : « on recommence »', () => {
    const { unmount } = renderEnd(result())
    expect(screen.getByTestId('victory-art')).toBeInTheDocument()
    expect(screen.queryByTestId('retry-art')).toBeNull()
    unmount()
    renderEnd(result({ passed: false, score: 33, correctCount: 1 }))
    expect(screen.getByTestId('retry-art')).toBeInTheDocument()
    expect(screen.queryByTestId('victory-art')).toBeNull()
  })

  test('échec : score en couleur neutre, jamais en rouge', () => {
    const { unmount } = renderEnd(result({ passed: false, score: 33, correctCount: 1 }))
    expect(screen.getByTestId('score')).toHaveClass('text-text')
    expect(screen.getByTestId('score')).not.toHaveClass('text-error')
    unmount()
    renderExerciseResult(false)
    expect(screen.getByTestId('score')).toHaveClass('text-text')
    expect(screen.getByTestId('score')).not.toHaveClass('text-error')
  })

  test('page introuvable, pas de connexion : leur dessin', () => {
    renderWithProviders(
      <MemoryRouter>
        <NotFound />
      </MemoryRouter>
    )
    expect(screen.getByTestId('not-found-art')).toBeInTheDocument()
    renderWithProviders(<NoConnection onRetry={() => {}} />)
    expect(screen.getByTestId('no-connection-art')).toBeInTheDocument()
  })

  test('catalogue vide : la boîte vide', () => {
    renderWithProviders(
      <MemoryRouter>
        <CourseList courses={[]} />
      </MemoryRouter>
    )
    expect(screen.getByTestId('empty-art')).toBeInTheDocument()
  })
})

describe('illustrations : règles du guide de style', () => {
  test('décoratives, sans rouge, un dessin différent pour chaque écran', () => {
    const drawings = new Set<string>()
    for (const Art of [
      LessonVictoryArt,
      LessonRetryArt,
      LevelUpArt,
      NotFoundArt,
      NoConnectionArt,
      ErrorArt,
      EmptyArt,
    ]) {
      const { container, unmount } = render(<Art />)
      const svg = container.querySelector('svg')
      expect(svg?.getAttribute('aria-hidden'), Art.name).toBe('true')
      for (const red of REDS) {
        expect(container.innerHTML, `${Art.name} ${red}`).not.toContain(red)
      }
      drawings.add(svg?.innerHTML ?? '')
      unmount()
    }
    expect(drawings.size).toBe(7)
  })

  test('la victoire montre notre flamme de série', () => {
    const { container } = render(<LessonVictoryArt />)
    expect(container.querySelector('[data-art="flame"]')).not.toBeNull()
  })
})

describe('flamme de série', () => {
  test('active : cœur jaune ; série à 0 : cœur pâle, de la couleur de la flamme', () => {
    const { container, unmount } = render(<IconStreak />)
    let paths = container.querySelectorAll('path')
    expect(paths).toHaveLength(2)
    expect(paths[1]?.getAttribute('fill')).toBe('#FFC72C')
    unmount()
    const off = render(<IconStreak active={false} />)
    paths = off.container.querySelectorAll('path')
    expect(paths[1]?.getAttribute('fill')).toBe('currentColor')
    expect(paths[1]?.getAttribute('opacity')).toBe('0.35')
  })

  test('carte de série : flamme active seulement avec une série en cours', () => {
    const { container, unmount } = renderWithProviders(
      <MemoryRouter>
        <StreakCard
          user={makeUser({ streak: { count: 3, best: 3, goal: null, doneToday: true }, xp: 40 })}
        />
      </MemoryRouter>
    )
    expect(container.querySelector('path[fill="#FFC72C"]')).not.toBeNull()
    unmount()
    const zero = renderWithProviders(
      <MemoryRouter>
        <StreakCard
          user={makeUser({ streak: { count: 0, best: 0, goal: null, doneToday: false }, xp: 0 })}
        />
      </MemoryRouter>
    )
    expect(zero.container.querySelector('path[fill="#FFC72C"]')).toBeNull()
  })

  test('pastille de l’en-tête : même règle que la carte', () => {
    const { container, unmount } = renderWithProviders(
      <MemoryRouter>
        <StreakChip
          user={makeUser({ streak: { count: 3, best: 3, goal: null, doneToday: true }, xp: 40 })}
        />
      </MemoryRouter>
    )
    expect(container.querySelector('path[fill="#FFC72C"]')).not.toBeNull()
    unmount()
    const zero = renderWithProviders(
      <MemoryRouter>
        <StreakChip
          user={makeUser({ streak: { count: 0, best: 0, goal: null, doneToday: false }, xp: 0 })}
        />
      </MemoryRouter>
    )
    expect(zero.container.querySelector('path[fill="#FFC72C"]')).toBeNull()
  })
})
