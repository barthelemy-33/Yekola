import { DateTime } from 'luxon'
import LevelExercise from '#models/level_exercise'
import Level from '#models/level'
import UserProgress from '#models/user_progress'
import Lesson from '#models/lesson'
import ContentSync from '#services/content/content_sync'
import { sampleContent } from '#tests/helpers/content'
import type { Difficulty, LessonContent } from '#types/content'

function lesson(slug: string, kind: 'rappel' | 'lecon'): LessonContent {
  return {
    slug,
    kind,
    title: slug,
    steps: [{ type: 'explication', content: 'Texte' }],
    quiz: [{ question: 'Q ?', options: [{ label: 'Oui', correct: true }, { label: 'Non' }] }],
  }
}

/**
 * Cours HTML à trois niveaux :
 * - débutant : 3 leçons + exercice HTML (contenu d'exemple) ;
 * - intermédiaire : 2 leçons + exercice JS (4 vérifications) ;
 * - difficile : 1 leçon + exercice CSS avec HTML d'aperçu.
 */
export async function seedThreeLevels() {
  const content = sampleContent()
  content[0].levels.push({
    difficulty: 'intermediaire',
    title: 'Intermédiaire',
    lessons: [lesson('rappel', 'rappel'), lesson('fonctions', 'lecon')],
    exercise: {
      title: 'Fonctions',
      instructions: 'Écris add(a, b), une variable total et affiche « Total : 5 ».',
      language: 'js',
      starterCode: '// Ton code ici\n',
      checks: [
        {
          label: 'add(2, 3) renvoie 5',
          kind: 'js_function_returns',
          function: 'add',
          args: [2, 3],
          expected: 5,
        },
        {
          label: 'add(-1, 1) renvoie 0',
          kind: 'js_function_returns',
          function: 'add',
          args: [-1, 1],
          expected: 0,
          hint: 'Pense aux nombres négatifs.',
        },
        { label: 'total vaut 5', kind: 'js_variable_equals', variable: 'total', expected: 5 },
        { label: 'Affiche « Total : 5 »', kind: 'js_console_output', lines: ['Total : 5'] },
      ],
      solution:
        'function add(a, b) { return a + b }\nconst total = add(2, 3)\nconsole.log("Total : " + total)',
    },
  })
  content[0].levels.push({
    difficulty: 'difficile',
    title: 'Difficile',
    lessons: [lesson('rappel', 'rappel')],
    exercise: {
      title: 'Titre rouge',
      instructions: 'Colore le titre en rouge.',
      language: 'css',
      previewHtml: '<h1>Mon titre</h1>',
      checks: [
        {
          label: 'Le titre est rouge',
          kind: 'css_property',
          selector: 'h1',
          property: 'color',
          values: ['red', '#ff0000', '#f00'],
        },
      ],
      solution: 'h1 { color: red; }',
    },
  })
  await ContentSync.run('fr', content)
}

export async function exerciseIdOf(difficulty: Difficulty) {
  const exercise = await LevelExercise.query()
    .whereHas('level', (level) => {
      level.where('difficulty', difficulty).whereHas('course', (course) => {
        course.where({ slug: 'html', language: 'fr' })
      })
    })
    .firstOrFail()
  return exercise.id
}

/**
 * Valide un niveau directement en base.
 */
export async function validateLevelInDb(
  userId: number,
  difficulty: Difficulty,
  method: 'termine' | 'saute_par_test' = 'termine'
) {
  const level = await Level.query()
    .where('difficulty', difficulty)
    .whereHas('course', (course) => course.where({ slug: 'html', language: 'fr' }))
    .firstOrFail()
  await UserProgress.create({
    userId,
    levelId: level.id,
    validationMethod: method,
    completedAt: DateTime.now(),
  })
}

/**
 * Marque toutes les leçons publiées d'un niveau comme réussies, en base.
 */
export async function completeLessonsInDb(userId: number, difficulty: Difficulty) {
  const lessons = await Lesson.query()
    .where('is_published', true)
    .whereHas('level', (level) => {
      level.where('difficulty', difficulty).whereHas('course', (course) => {
        course.where({ slug: 'html', language: 'fr' })
      })
    })
  for (const published of lessons) {
    await UserProgress.create({
      userId,
      lessonId: published.id,
      attempts: 1,
      bestScore: 100,
      completedAt: DateTime.now(),
    })
  }
}

export const HTML_SOLUTION = '<h1>Bonjour Yekola</h1>\n<p>Je m’appelle Awa.</p>'
export const JS_SOLUTION =
  'function add(a, b) { return a + b }\nconst total = add(2, 3)\nconsole.log("Total : " + total)'
