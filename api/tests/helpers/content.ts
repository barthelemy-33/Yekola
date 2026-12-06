import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type { Assert } from '@japa/assert'
import Course from '#models/course'
import Level from '#models/level'
import Lesson from '#models/lesson'
import ContentSync from '#services/content/content_sync'
import { sampleContentFr } from '#database/data/sample_content_fr'
import type { CourseContent, QuestionContent } from '#types/content'

/**
 * Copie modifiable du contenu d'exemple.
 */
export function sampleContent(): CourseContent[] {
  return structuredClone(sampleContentFr)
}

export function syncSample() {
  return ContentSync.run('fr', sampleContent())
}

/**
 * Vérifie que `action` est refusée par la base avec la contrainte attendue.
 * L'action tourne dans un savepoint : son échec n'annule pas le reste du test.
 */
export async function expectViolation(
  assert: Assert,
  constraint: string,
  action: (trx: TransactionClientContract) => Promise<unknown>
) {
  let error: unknown = null
  try {
    await db.transaction(async (trx) => {
      await action(trx)
      // Force la vérification des contraintes différées
      await trx.rawQuery('SET CONSTRAINTS ALL IMMEDIATE')
    })
  } catch (caught) {
    error = caught
  }
  assert.isNotNull(error, `la contrainte « ${constraint} » aurait dû refuser l'opération`)
  assert.include(String(error), constraint)
}

/**
 * Force la vérification des contraintes différées (sinon faite au COMMIT,
 * qui n'arrive jamais dans les tests), puis remet le mode différé : le
 * réglage dure jusqu'à la fin de la transaction, qui englobe tout le test.
 */
export async function checkDeferredConstraints() {
  await db.rawQuery('SET CONSTRAINTS ALL IMMEDIATE')
  await db.rawQuery('SET CONSTRAINTS ALL DEFERRED')
}

/**
 * Crée un cours minimal : cours → niveau débutant → une leçon.
 */
export async function createCourse(slug = 'html', language: 'fr' | 'en' = 'fr') {
  const course = await Course.create({
    slug,
    language,
    title: slug.toUpperCase(),
    description: 'Description',
  })
  const level = await Level.create({
    courseId: course.id,
    difficulty: 'debutant',
    position: 1,
    title: 'Débutant',
  })
  const lesson = await Lesson.create({
    levelId: level.id,
    slug: 'introduction',
    kind: 'intro',
    title: 'Introduction',
    position: 1,
  })
  return { course, level, lesson }
}

/**
 * QCM minimal valide : 5 questions (minimum imposé par validateContent),
 * la première réponse est la bonne.
 */
export function fiveQuestions(): QuestionContent[] {
  const questions: QuestionContent[] = []
  for (let i = 1; i <= 5; i++) {
    questions.push({
      question: `Question ${i} ?`,
      options: [{ label: 'Bonne', correct: true }, { label: 'Fausse' }],
    })
  }
  return questions
}
