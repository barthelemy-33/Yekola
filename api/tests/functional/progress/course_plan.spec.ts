import { test } from '@japa/runner'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login } from '#tests/helpers/auth'
import { enrollInDb, findLessonId } from '#tests/helpers/catalogue'
import { completeLessonInDb } from '#tests/helpers/progress'
import { exerciseIdOf, seedThreeLevels, validateLevelInDb } from '#tests/helpers/exercises'

type Client = ConstructorParameters<typeof BrowserSession>[0]

/**
 * Statuts du plan sous une forme lisible : « niveau:leçon » → statut.
 */
function statusesOf(plan: any) {
  const result: string[] = []
  for (const level of plan.levels) {
    const lessons: string[] = []
    for (const lesson of level.lessons) {
      lessons.push(lesson.status)
    }
    result.push(
      `${level.difficulty}=${level.status} [${lessons.join(',')}] ex=${level.exercise.status}`
    )
  }
  return result
}

async function planOf(browser: BrowserSession) {
  const response = await browser.get('/api/courses/html')
  return response.body().data
}

async function catalogueOf(browser: BrowserSession) {
  const response = await browser.get('/api/courses')
  return response.body().data
}

async function enrolledStudent(client: Client) {
  const user = await createUser()
  await enrollInDb(user, 'html')
  const browser = new BrowserSession(client)
  await login(browser)
  return { user, browser }
}

// Cours : débutant (3 leçons + ex), intermédiaire (2 + ex), difficile (1 + ex) = 9 unités

test.group('Progression | plan du cours', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedThreeLevels())

  test('visiteur : aperçu d’un nouvel élève, clairement indiqué', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    const response = await browser.get('/api/courses/html')

    const plan = response.body().data
    assert.isTrue(plan.preview)
    assert.isFalse(plan.enrolled)
    assert.deepEqual(statusesOf(plan), [
      'debutant=open [open,locked,locked] ex=open',
      'intermediaire=locked [locked,locked] ex=locked',
      'difficile=locked [locked] ex=locked',
    ])
    assert.equal(plan.progress.percent, 0)
    assert.equal(plan.progress.next.type, 'lesson')
  })

  test('connecté non inscrit : aperçu aussi, même s’il a de la progression ailleurs', async ({
    client,
    assert,
  }) => {
    const user = await createUser()
    // Progression en base, mais pas d'inscription : on montre l'aperçu
    await completeLessonInDb(user.id, await findLessonId('html', 'introduction'))
    const browser = new BrowserSession(client)
    await login(browser)

    const plan = await planOf(browser)
    assert.isTrue(plan.preview)
    assert.equal(plan.levels[0].lessons[0].status, 'open')
  })

  test('inscrit : ses vrais statuts, pas d’aperçu', async ({ client, assert }) => {
    const { user, browser } = await enrolledStudent(client)
    await completeLessonInDb(user.id, await findLessonId('html', 'introduction'))

    const plan = await planOf(browser)
    assert.isFalse(plan.preview)
    assert.deepEqual(statusesOf(plan)[0], 'debutant=open [completed,open,locked] ex=open')
    assert.equal(plan.progress.percent, 11)
    assert.deepEqual(plan.progress.next, {
      type: 'lesson',
      id: await findLessonId('html', 'les-balises'),
      title: 'Les balises',
    })
  })

  test('parcours complet : leçons, exercice, niveau suivant, cours terminé', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await enrolledStudent(client)
    const plan = async () => await planOf(browser)

    for (const slug of ['introduction', 'les-balises', 'les-titres']) {
      await completeLessonInDb(user.id, await findLessonId('html', slug))
    }
    let current = await plan()
    assert.deepEqual(current.progress.next, {
      type: 'exercise',
      id: await exerciseIdOf('debutant'),
      title: 'Ta première page',
    })
    assert.equal(current.progress.percent, 33)

    await validateLevelInDb(user.id, 'debutant', 'termine')
    current = await plan()
    assert.equal(current.levels[0].status, 'validated')
    assert.equal(current.levels[0].validationMethod, 'termine')
    assert.equal(current.levels[1].status, 'open')
    assert.equal(current.progress.next.title, 'rappel')
    assert.equal(current.progress.percent, 44)

    await validateLevelInDb(user.id, 'intermediaire', 'saute_par_test')
    await validateLevelInDb(user.id, 'difficile', 'saute_par_test')
    current = await plan()
    assert.equal(current.progress.percent, 100)
    assert.isNull(current.progress.next)
    assert.isTrue(current.progress.courseCompleted)
  })

  test('niveau sauté : compté entièrement, ses leçons ouvertes', async ({ client, assert }) => {
    const { user, browser } = await enrolledStudent(client)
    await validateLevelInDb(user.id, 'debutant', 'saute_par_test')

    const plan = await planOf(browser)
    assert.deepEqual(statusesOf(plan), [
      'debutant=validated [open,open,open] ex=open',
      'intermediaire=open [open,locked] ex=open',
      'difficile=locked [locked] ex=locked',
    ])
    assert.equal(plan.progress.percent, 44)
  })
})

test.group('Progression | pourcentage dans le catalogue', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedThreeLevels())

  test('percent pour un cours suivi, null sinon', async ({ client, assert }) => {
    const visitor = new BrowserSession(client)
    const [anonymous] = await catalogueOf(visitor)
    assert.isNull(anonymous.percent)

    const { user, browser } = await enrolledStudent(client)
    await completeLessonInDb(user.id, await findLessonId('html', 'introduction'))
    const [course] = await catalogueOf(browser)
    assert.equal(course.percent, 11)
  })
})
