import { describe, expect, test } from 'vitest'
import { levelNodes, nodeName, zigzagOffset, ZIGZAG } from './course_path.ts'
import { translate } from './i18n.ts'
import { pickCurrentCourse } from './courses.ts'
import { redirectFor } from './redirects.ts'
import { levelIndexOfNext } from '../components/path/course_path.tsx'
import { groupByCategory } from '../components/course_list.tsx'
import { activeEntry } from '../components/app_layout.tsx'
import { makePlan, makeSummary } from '../test/courses.ts'
import { makeUser } from '../test/render.tsx'
import type { MessageKey } from '../i18n/types.ts'

const t = (key: MessageKey, vars?: Record<string, string | number>) => translate('fr', key, vars)

function beginner() {
  const level = makePlan().levels[0]
  if (!level) {
    throw new Error('niveau manquant')
  }
  return level
}

describe('zigzag', () => {
  test('motif 0, +40, +64, +40, 0, −40, −64, −40 puis recommence', () => {
    const offsets = []
    for (let index = 0; index < 10; index++) {
      offsets.push(zigzagOffset(index))
    }
    expect(offsets).toEqual([0, 40, 64, 40, 0, -40, -64, -40, 0, 40])
  })

  test('ne dépasse jamais 64 px (le chemin reste dans un écran de 320 px)', () => {
    for (const offset of ZIGZAG) {
      expect(Math.abs(offset)).toBeLessThanOrEqual(64)
    }
  })
})

describe("nœuds d'un niveau", () => {
  test('leçons dans l’ordre, puis l’exercice ; états et décalages', () => {
    const nodes = levelNodes(beginner(), { type: 'lesson', id: 3, title: 'Les titres' })
    const summary = []
    for (const node of nodes) {
      summary.push([node.key, node.state, node.offset, node.bubble])
    }
    expect(summary).toEqual([
      ['lesson-1', 'completed', 0, null],
      ['lesson-2', 'completed', 40, null],
      ['lesson-3', 'next', 64, 'start'],
      ['lesson-4', 'locked', 40, null],
      // Exercice : toujours au centre ; ouvert dans un niveau en cours = « Passer le test ».
      ['exercise-7', 'open', 0, 'test'],
    ])
  })

  test("numéros de leçon : l'introduction n'est pas comptée", () => {
    const nodes = levelNodes(beginner(), null)
    const numbers = []
    for (const node of nodes) {
      numbers.push(node.number)
    }
    expect(numbers).toEqual([0, 1, 2, 3, 0])
  })

  test("exercice d'un niveau validé : pas de bulle", () => {
    const level = { ...beginner(), status: 'validated' as const }
    level.exercise = { id: 7, title: 'Ma page', status: 'completed' }
    const nodes = levelNodes(level, null)
    expect(nodes.at(-1)?.bubble).toBeNull()
    expect(nodes.at(-1)?.state).toBe('completed')
  })

  test('exercice prochaine étape : état « next » et bulle « Passer le test »', () => {
    const nodes = levelNodes(beginner(), { type: 'exercise', id: 7, title: 'Ma page' })
    expect(nodes.at(-1)?.state).toBe('next')
    expect(nodes.at(-1)?.bubble).toBe('test')
    // Une leçon au même id n'est pas la prochaine étape.
    expect(levelNodes(beginner(), { type: 'exercise', id: 3, title: 'x' })[2]?.state).toBe('open')
  })

  test('noms lus par les lecteurs d’écran', () => {
    const names = []
    for (const node of levelNodes(beginner(), { type: 'lesson', id: 3, title: 'Les titres' })) {
      names.push(nodeName(node, t))
    }
    expect(names).toEqual([
      'Introduction, C’est quoi HTML ?, terminée',
      'Leçon 1, Ma première page, terminée',
      'Leçon 2, Les titres, prochaine leçon',
      'Leçon 3, Les paragraphes, verrouillée',
      'Exercice de fin de niveau, Ma page de présentation, ouvert',
    ])
  })

  test('rappel et exercice verrouillé', () => {
    const level = makePlan().levels[1]
    if (!level) {
      throw new Error('niveau manquant')
    }
    const names = []
    for (const node of levelNodes(level, null)) {
      names.push(nodeName(node, t))
    }
    expect(names[0]).toBe('Rappel, Rappel, verrouillée')
    expect(names[2]).toBe('Exercice de fin de niveau, Ma galerie, verrouillé')
  })
})

describe('niveau de la prochaine étape', () => {
  test('leçon, exercice, ou premier niveau à défaut', () => {
    expect(levelIndexOfNext(makePlan())).toBe(0)
    const progress = makePlan().progress
    expect(
      levelIndexOfNext(
        makePlan({ progress: { ...progress, next: { type: 'lesson', id: 6, title: '' } } })
      )
    ).toBe(1)
    expect(
      levelIndexOfNext(
        makePlan({ progress: { ...progress, next: { type: 'exercise', id: 8, title: '' } } })
      )
    ).toBe(1)
    // Un exercice qui porte l'id d'une leçon n'est pas confondu avec elle.
    expect(
      levelIndexOfNext(
        makePlan({ progress: { ...progress, next: { type: 'exercise', id: 6, title: '' } } })
      )
    ).toBe(0)
    expect(levelIndexOfNext(makePlan({ progress: { ...progress, next: null } }))).toBe(0)
  })
})

describe('« Mon cours »', () => {
  const courses = [
    makeSummary({ slug: 'html' }),
    makeSummary({ slug: 'css', enrolled: true }),
    makeSummary({ slug: 'js', enrolled: true }),
  ]

  test("le dernier cours ouvert sur l'appareil, s'il existe encore", () => {
    expect(pickCurrentCourse('html', courses)).toBe('html')
  })

  test('sinon le premier cours suivi', () => {
    expect(pickCurrentCourse(null, courses)).toBe('css')
    expect(pickCurrentCourse('ancien-cours', courses)).toBe('css')
  })

  test('aucun cours suivi : aucun', () => {
    expect(pickCurrentCourse(null, [makeSummary()])).toBeNull()
  })
})

test('catalogue rangé par catégorie, dans l’ordre', () => {
  const groups = groupByCategory([
    makeSummary({ slug: 'html' }),
    makeSummary({ slug: 'word', category: 'bureautique' }),
    makeSummary({ slug: 'css' }),
  ])
  const result = []
  for (const group of groups) {
    const slugs = []
    for (const course of group.courses) {
      slugs.push(course.slug)
    }
    result.push([group.category, slugs])
  }
  expect(result).toEqual([
    ['programmation', ['html', 'css']],
    ['bureautique', ['word']],
  ])
})

describe('accès « ouvert »', () => {
  const at = { pathname: '/cours', search: '' }

  test('visiteur : la page s’affiche', () => {
    expect(redirectFor('open', null, at)).toBeNull()
  })

  test('élève sans onboarding : vers l’onboarding', () => {
    expect(redirectFor('open', makeUser({ onboardingCompletedAt: null }), at)).toBe('/bienvenue')
  })

  test('élève : la page s’affiche', () => {
    expect(redirectFor('open', makeUser(), at)).toBeNull()
  })
})

test('entrée active du menu', () => {
  expect(activeEntry('/apprendre')).toBe('learn')
  expect(activeEntry('/cours/html')).toBe('learn')
  expect(activeEntry('/cours')).toBe('catalogue')
  expect(activeEntry('/profil')).toBe('profile')
  expect(activeEntry('/coursier')).toBeNull()
})
