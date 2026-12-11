import type { CoursePlan, CourseSummary, PlanLevel } from '../lib/types.ts'

/** Cours du catalogue (modifiable champ par champ). */
export function makeSummary(overrides: Partial<CourseSummary> = {}): CourseSummary {
  return {
    slug: 'html',
    category: 'programmation',
    title: 'HTML',
    description: 'Construis tes pages web.',
    icon: 'html',
    lessonsCount: 52,
    enrolled: false,
    percent: null,
    ...overrides,
  }
}

/**
 * Plan d'un cours de test : niveau débutant ouvert (intro terminée, leçon 1
 * terminée, leçon 2 prochaine, leçon 3 verrouillée, exercice ouvert),
 * niveau intermédiaire verrouillé.
 */
export function makePlan(overrides: Partial<CoursePlan> = {}): CoursePlan {
  const beginner: PlanLevel = {
    difficulty: 'debutant',
    title: 'Les bases d’une page web',
    position: 1,
    status: 'open',
    validationMethod: null,
    lessons: [
      {
        id: 1,
        title: 'C’est quoi HTML ?',
        kind: 'intro',
        position: 1,
        status: 'completed',
        stepsCount: 3,
        started: false,
      },
      {
        id: 2,
        title: 'Ma première page',
        kind: 'lecon',
        position: 2,
        status: 'completed',
        stepsCount: 3,
        started: false,
      },
      {
        id: 3,
        title: 'Les titres',
        kind: 'lecon',
        position: 3,
        status: 'open',
        stepsCount: 3,
        started: false,
      },
      {
        id: 4,
        title: 'Les paragraphes',
        kind: 'lecon',
        position: 4,
        status: 'locked',
        stepsCount: 3,
        started: false,
      },
    ],
    exercise: { id: 7, title: 'Ma page de présentation', status: 'open' },
  }
  const intermediate: PlanLevel = {
    difficulty: 'intermediaire',
    title: 'Liens et images',
    position: 2,
    status: 'locked',
    validationMethod: null,
    lessons: [
      {
        id: 5,
        title: 'Rappel',
        kind: 'rappel',
        position: 1,
        status: 'locked',
        stepsCount: 3,
        started: false,
      },
      {
        id: 6,
        title: 'Les liens',
        kind: 'lecon',
        position: 2,
        status: 'locked',
        stepsCount: 3,
        started: false,
      },
    ],
    exercise: { id: 8, title: 'Ma galerie', status: 'locked' },
  }
  return {
    slug: 'html',
    category: 'programmation',
    title: 'HTML',
    description: 'Construis tes pages web.',
    icon: 'html',
    enrolled: true,
    startedAt: '2026-12-01T10:00:00.000Z',
    preview: false,
    progress: {
      percent: 25,
      next: { type: 'lesson', id: 3, title: 'Les titres' },
      courseCompleted: false,
    },
    levels: [beginner, intermediate],
    ...overrides,
  }
}
