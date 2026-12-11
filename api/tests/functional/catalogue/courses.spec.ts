import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login } from '#tests/helpers/auth'
import {
  SECRET_KEYS,
  enrollInDb,
  findCourse,
  seedCatalogue,
  setLocale,
} from '#tests/helpers/catalogue'

function slugsOf(body: { data: { slug: string }[] }) {
  const slugs: string[] = []
  for (const course of body.data) {
    slugs.push(course.slug)
  }
  return slugs
}

test.group('Catalogue | GET /api/courses', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedCatalogue())

  test('visiteur : cours publiés en français par défaut, dans l’ordre', async ({
    client,
    assert,
  }) => {
    const browser = new BrowserSession(client)
    const response = await browser.get('/api/courses')

    response.assertStatus(200)
    assert.deepEqual(slugsOf(response.body()), ['html', 'css'], 'js (non publié) est absent')
    response.assertBodyContains({
      data: [
        {
          slug: 'html',
          category: 'programmation',
          title: 'HTML',
          lessonsCount: 3,
          enrolled: false,
        },
      ],
    })
    assert.deepEqual(Object.keys(response.body().data[0]), [
      'slug',
      'category',
      'title',
      'description',
      'icon',
      'lessonsCount',
      'enrolled',
      'percent',
    ])
  })

  test('visiteur : ?language=en donne les cours anglais', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    const response = await browser.get('/api/courses?language=en')

    response.assertStatus(200)
    assert.deepEqual(slugsOf(response.body()), ['html'])
    response.assertBodyContains({ data: [{ title: 'HTML (English)' }] })
  })

  test('visiteur : ?language inconnue → 422', async ({ client }) => {
    const browser = new BrowserSession(client)
    const response = await browser.get('/api/courses?language=de')
    response.assertStatus(422)
  })

  test('connecté : sa langue, même avec ?language', async ({ client, assert }) => {
    const user = await createUser()
    await setLocale(user, 'en')
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.get('/api/courses?language=fr')
    response.assertStatus(200)
    assert.deepEqual(slugsOf(response.body()), ['html'])
    response.assertBodyContains({ data: [{ title: 'HTML (English)' }] })
  })

  test('connecté : enrolled vrai pour ses cours seulement', async ({ client }) => {
    const user = await createUser()
    await enrollInDb(user, 'css')
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.get('/api/courses')
    response.assertBodyContains({
      data: [
        { slug: 'html', enrolled: false },
        { slug: 'css', enrolled: true },
      ],
    })
  })

  test('les leçons non publiées ne sont pas comptées', async ({ client }) => {
    const html = await findCourse('html')
    await db
      .from('lessons')
      .whereIn('level_id', db.from('levels').select('id').where('course_id', html.id))
      .where('slug', 'les-titres')
      .update({ is_published: false })

    const browser = new BrowserSession(client)
    const response = await browser.get('/api/courses')
    response.assertBodyContains({ data: [{ slug: 'html', lessonsCount: 2 }] })
  })
})

test.group('Catalogue | GET /api/courses/:slug', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedCatalogue())

  test('visiteur : plan du cours sans aucun contenu de leçon', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    const response = await browser.get('/api/courses/html')

    response.assertStatus(200)
    const plan = response.body().data
    assert.equal(plan.slug, 'html')
    assert.equal(plan.category, 'programmation')
    assert.isFalse(plan.enrolled)
    assert.isNull(plan.startedAt)
    assert.lengthOf(plan.levels, 1)
    assert.equal(plan.levels[0].difficulty, 'debutant')
    assert.deepEqual(Object.keys(plan.levels[0].lessons[0]), [
      'id',
      'title',
      'kind',
      'position',
      'status',
      'stepsCount',
      'started',
    ])
    assert.isFalse(plan.levels[0].lessons[0].started)
    assert.deepEqual(Object.keys(plan.levels[0].exercise), ['id', 'title', 'status'])
    assert.equal(plan.levels[0].exercise.title, 'Ta première page')

    const raw = JSON.stringify(response.body())
    for (const forbidden of ['"steps"', 'quiz', 'options', 'instructions', ...SECRET_KEYS]) {
      assert.notInclude(raw, forbidden)
    }
  })

  test('niveaux et leçons non publiés absents du plan', async ({ client, assert }) => {
    const html = await findCourse('html')
    await db
      .from('lessons')
      .whereIn('level_id', db.from('levels').select('id').where('course_id', html.id))
      .where('slug', 'les-balises')
      .update({ is_published: false })
    await db.table('levels').insert({
      course_id: html.id,
      difficulty: 'intermediaire',
      position: 2,
      title: 'Intermédiaire (brouillon)',
      is_published: false,
      created_at: new Date(),
    })

    const browser = new BrowserSession(client)
    const response = await browser.get('/api/courses/html')

    const plan = response.body().data
    assert.lengthOf(plan.levels, 1)
    const titles: string[] = []
    for (const lesson of plan.levels[0].lessons) {
      titles.push(lesson.title)
    }
    assert.deepEqual(titles, ["C'est quoi HTML ?", 'Les titres'])
  })

  test('cours inconnu, non publié ou de l’autre langue → 404', async ({ client }) => {
    const browser = new BrowserSession(client)

    const unknown = await browser.get('/api/courses/python')
    unknown.assertStatus(404)
    unknown.assertBodyContains({ errors: [{ code: 'E_NOT_FOUND' }] })

    const unpublished = await browser.get('/api/courses/js')
    unpublished.assertStatus(404)

    const otherLanguage = await browser.get('/api/courses/css?language=en')
    otherLanguage.assertStatus(404)
  })

  test('connecté et inscrit : enrolled et startedAt', async ({ client, assert }) => {
    const user = await createUser()
    await enrollInDb(user, 'html')
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.get('/api/courses/html')
    response.assertStatus(200)
    assert.isTrue(response.body().data.enrolled)
    assert.isString(response.body().data.startedAt)
  })

  test('nombre d’étapes de chaque leçon', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    const response = await browser.get('/api/courses/html')
    for (const lesson of response.body().data.levels[0].lessons) {
      const rows = await db.from('lesson_steps').where('lesson_id', lesson.id).count('* as total')
      assert.equal(lesson.stepsCount, Number(rows[0].total))
      assert.isAbove(lesson.stepsCount, 0)
    }
  })

  test('« déjà ouverte » : seulement les leçons que cet élève a ouvertes', async ({
    client,
    assert,
  }) => {
    const user = await createUser()
    await enrollInDb(user, 'html')
    const other = await createUser('autre@yekola.dev')
    await enrollInDb(other, 'html')
    const browser = new BrowserSession(client)
    await login(browser)

    const before = await browser.get('/api/courses/html')
    const lessons = before.body().data.levels[0].lessons
    for (const lesson of lessons) {
      assert.isFalse(lesson.started)
    }

    const opened = await browser.get(`/api/lessons/${lessons[0].id}`)
    opened.assertStatus(200)
    const after = await browser.get('/api/courses/html')
    const started = []
    for (const lesson of after.body().data.levels[0].lessons) {
      started.push(lesson.started)
    }
    assert.deepEqual(started, [true, ...new Array(lessons.length - 1).fill(false)])

    // Un autre élève inscrit ne voit pas la leçon ouverte par le premier.
    const otherBrowser = new BrowserSession(client)
    await login(otherBrowser, 'autre@yekola.dev')
    const seen = await otherBrowser.get('/api/courses/html')
    assert.isFalse(seen.body().data.levels[0].lessons[0].started)
  })
})
