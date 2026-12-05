import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { loadCourseProgress } from '#services/course_progress'
import { createUser, isolateEachTest } from '#tests/helpers/auth'
import { findCourse, findLessonId } from '#tests/helpers/catalogue'
import { seedThreeLevels, validateLevelInDb } from '#tests/helpers/exercises'
import { completeLessonInDb } from '#tests/helpers/progress'
import ContentSync from '#services/content/content_sync'
import { sampleContent } from '#tests/helpers/content'

/**
 * Compte les requêtes SQL exécutées pendant `action`.
 */
async function countQueries(action: () => Promise<unknown>) {
  let count = 0
  const knex = db.connection().getWriteClient()
  const listener = () => count++
  knex.on('query', listener)
  try {
    await action()
  } finally {
    knex.off('query', listener)
  }
  return count
}

test.group('Progression | chargement depuis la base', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedThreeLevels())

  test('statuts calculés depuis user_progress', async ({ assert }) => {
    const user = await createUser()
    const html = await findCourse('html')
    await completeLessonInDb(user.id, await findLessonId('html', 'introduction'))
    await validateLevelInDb(user.id, 'debutant', 'saute_par_test')

    const progress = await loadCourseProgress(user.id, html.id)
    assert.equal(progress.levels[0].status, 'validated')
    assert.equal(progress.levels[0].lessons[0].status, 'completed')
    assert.equal(progress.levels[0].lessons[1].status, 'open', 'niveau sauté : révision libre')
    assert.equal(progress.levels[1].status, 'open')
    assert.equal(progress.levels[2].status, 'locked')
  })

  test('sans utilisateur : état d’un nouvel élève', async ({ assert }) => {
    const html = await findCourse('html')
    const progress = await loadCourseProgress(null, html.id)
    assert.equal(progress.levels[0].lessons[0].status, 'open')
    assert.equal(progress.levels[0].lessons[1].status, 'locked')
    assert.equal(progress.percent, 0)
  })

  test('leçon et niveau non publiés ignorés', async ({ assert }) => {
    const user = await createUser()
    const html = await findCourse('html')
    const intro = await findLessonId('html', 'introduction')
    const balises = await findLessonId('html', 'les-balises')
    await completeLessonInDb(user.id, intro)
    await db.from('lessons').where('id', balises).update({ is_published: false })
    await db.from('levels').where('difficulty', 'difficile').update({ is_published: false })

    const progress = await loadCourseProgress(user.id, html.id)
    assert.lengthOf(progress.levels, 2)
    // « les-titres » suit directement l'introduction réussie
    assert.deepEqual(progress.levels[0].lessons[1], {
      id: await findLessonId('html', 'les-titres'),
      title: 'Les titres',
      kind: 'lecon',
      status: 'open',
    })
    // 2 niveaux : (2 leçons + 1 ex) + (2 leçons + 1 ex) = 6 unités, 1 faite
    assert.equal(progress.percent, 16)
  })

  test('nombre de requêtes fixe, quel que soit le nombre de leçons', async ({ assert }) => {
    const user = await createUser()
    const html = await findCourse('html')
    const before = await countQueries(() => loadCourseProgress(user.id, html.id))

    // On ajoute 10 leçons au niveau débutant
    const content = sampleContent()
    for (let i = 1; i <= 10; i++) {
      content[0].levels[0].lessons.push({
        slug: `extra-${i}`,
        kind: 'lecon',
        title: `Extra ${i}`,
        steps: [{ type: 'explication', content: 'x' }],
        quiz: [{ question: 'Q ?', options: [{ label: 'A', correct: true }, { label: 'B' }] }],
      })
    }
    await ContentSync.run('fr', content)
    const after = await countQueries(() => loadCourseProgress(user.id, html.id))

    assert.isAbove(before, 0)
    assert.equal(after, before)
    assert.isAtMost(after, 4)
  })
})
