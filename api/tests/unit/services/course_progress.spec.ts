import { test } from '@japa/runner'
import { computeCourseProgress, type ProgressInput } from '#services/course_progress'
import type { ValidationMethod } from '#types/content'

/**
 * Cours : niveau 1 (leçons 11, 12, 13 + exercice 101), niveau 2 (leçons
 * 21, 22 + exercice 201), niveau 3 (leçon 31 + exercice 301).
 * Total : 4 + 3 + 2 = 9 unités.
 */
function course(
  done: { lessons?: number[]; exercises?: number[]; levels?: [number, ValidationMethod][] } = {}
): ProgressInput {
  return {
    levels: [
      {
        id: 1,
        difficulty: 'debutant',
        title: 'Débutant',
        lessons: [
          { id: 11, title: 'Intro', kind: 'intro' },
          { id: 12, title: 'Balises', kind: 'lecon' },
          { id: 13, title: 'Titres', kind: 'lecon' },
        ],
        exercise: { id: 101, title: 'Ex 1' },
      },
      {
        id: 2,
        difficulty: 'intermediaire',
        title: 'Intermédiaire',
        lessons: [
          { id: 21, title: 'Rappel', kind: 'rappel' },
          { id: 22, title: 'Fonctions', kind: 'lecon' },
        ],
        exercise: { id: 201, title: 'Ex 2' },
      },
      {
        id: 3,
        difficulty: 'difficile',
        title: 'Difficile',
        lessons: [{ id: 31, title: 'Rappel', kind: 'rappel' }],
        exercise: { id: 301, title: 'Ex 3' },
      },
    ],
    completedLessonIds: new Set(done.lessons ?? []),
    completedExerciseIds: new Set(done.exercises ?? []),
    validatedLevels: new Map(done.levels ?? []),
  }
}

function statuses(input: ProgressInput) {
  const progress = computeCourseProgress(input)
  const result: Record<string, string> = {}
  for (const level of progress.levels) {
    result[`niveau ${level.id}`] = level.status
    for (const lesson of level.lessons) {
      result[String(lesson.id)] = lesson.status
    }
    if (level.exercise) {
      result[`ex ${level.exercise.id}`] = level.exercise.status
    }
  }
  return { progress, result }
}

test.group('Services | computeCourseProgress', () => {
  test('nouvel élève : 1re leçon et 1er exercice ouverts, le reste verrouillé', ({ assert }) => {
    const { progress, result } = statuses(course())
    assert.deepEqual(result, {
      'niveau 1': 'open',
      '11': 'open',
      '12': 'locked',
      '13': 'locked',
      'ex 101': 'open',
      'niveau 2': 'locked',
      '21': 'locked',
      '22': 'locked',
      'ex 201': 'locked',
      'niveau 3': 'locked',
      '31': 'locked',
      'ex 301': 'locked',
    })
    assert.equal(progress.percent, 0)
    assert.deepEqual(progress.next, { type: 'lesson', id: 11, title: 'Intro' })
    assert.isFalse(progress.courseCompleted)
  })

  test('la leçon suivante s’ouvre quand la précédente est réussie', ({ assert }) => {
    const { progress, result } = statuses(course({ lessons: [11] }))
    assert.equal(result['11'], 'completed')
    assert.equal(result['12'], 'open')
    assert.equal(result['13'], 'locked')
    assert.deepEqual(progress.next, { type: 'lesson', id: 12, title: 'Balises' })
    assert.equal(progress.percent, 11, '1/9')
  })

  test('toutes les leçons réussies : la suite est l’exercice du niveau', ({ assert }) => {
    const { progress } = statuses(course({ lessons: [11, 12, 13] }))
    assert.deepEqual(progress.next, { type: 'exercise', id: 101, title: 'Ex 1' })
    assert.equal(progress.percent, 33, '3/9')
  })

  test('niveau sauté : ses leçons ouvertes, compté entièrement, niveau suivant ouvert', ({
    assert,
  }) => {
    const { progress, result } = statuses(
      course({ exercises: [101], levels: [[1, 'saute_par_test']] })
    )
    assert.equal(result['niveau 1'], 'validated')
    assert.equal(result['11'], 'open')
    assert.equal(result['13'], 'open')
    assert.equal(result['niveau 2'], 'open')
    assert.equal(result['21'], 'open')
    assert.equal(result['22'], 'locked')
    assert.equal(result['niveau 3'], 'locked')
    assert.equal(progress.percent, 44, '4/9')
    assert.deepEqual(progress.next, { type: 'lesson', id: 21, title: 'Rappel' })
    assert.equal(progress.levels[0].validationMethod, 'saute_par_test')
  })

  test('les sauts se font dans l’ordre : niveau 3 fermé tant que le 2 n’est pas validé', ({
    assert,
  }) => {
    // Une validation du niveau 3 sans le 2 (impossible via l'API) n'ouvre pas le 3 pour autant…
    const { result } = statuses(course({ levels: [[1, 'termine']] }))
    assert.equal(result['niveau 2'], 'open')
    assert.equal(result['niveau 3'], 'locked')
    assert.equal(result['ex 301'], 'locked')
  })

  test('une leçon réussie reste accessible même si une leçon est insérée avant elle', ({
    assert,
  }) => {
    const input = course({ lessons: [11, 12] })
    // Nouvelle leçon 15 insérée entre 11 et 12 lors d'une mise à jour du contenu
    input.levels[0].lessons.splice(1, 0, { id: 15, title: 'Nouvelle', kind: 'lecon' })
    const { result } = statuses(input)
    assert.equal(result['15'], 'open')
    assert.equal(result['12'], 'completed')
    assert.equal(result['13'], 'open')
  })

  test('tout validé : 100 % et cours terminé', ({ assert }) => {
    const { progress } = statuses(
      course({
        levels: [
          [1, 'termine'],
          [2, 'saute_par_test'],
          [3, 'termine'],
        ],
      })
    )
    assert.equal(progress.percent, 100)
    assert.isNull(progress.next)
    assert.isTrue(progress.courseCompleted)
  })

  test('cours sans niveau publié : 0 %, rien à faire, pas « terminé »', ({ assert }) => {
    const progress = computeCourseProgress({
      levels: [],
      completedLessonIds: new Set(),
      completedExerciseIds: new Set(),
      validatedLevels: new Map(),
    })
    assert.equal(progress.percent, 0)
    assert.isNull(progress.next)
    assert.isFalse(progress.courseCompleted)
  })

  test('niveau sans leçon publiée : la suite est directement l’exercice', ({ assert }) => {
    const input = course()
    input.levels[0].lessons = []
    const { progress } = statuses(input)
    assert.deepEqual(progress.next, { type: 'exercise', id: 101, title: 'Ex 1' })
  })
})
