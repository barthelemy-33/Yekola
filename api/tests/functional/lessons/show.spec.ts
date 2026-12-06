import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login } from '#tests/helpers/auth'
import {
  SECRET_KEYS,
  enrollInDb,
  findCourse,
  findLessonId,
  seedCatalogue,
} from '#tests/helpers/catalogue'

test.group('Leçons | GET /api/lessons/:id', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedCatalogue())

  test('visiteur → 401', async ({ client }) => {
    const id = await findLessonId('html', 'les-balises')
    const browser = new BrowserSession(client)

    const response = await browser.get(`/api/lessons/${id}`)
    response.assertStatus(401)
  })

  test('connecté mais pas inscrit → 403 E_NOT_ENROLLED', async ({ client }) => {
    await createUser()
    const id = await findLessonId('html', 'les-balises')
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.get(`/api/lessons/${id}`)
    response.assertStatus(403)
    response.assertBodyContains({ errors: [{ code: 'E_NOT_ENROLLED' }] })
  })

  test('inscrit → 200 : étapes et QCM, sans bonne réponse ni explication', async ({
    client,
    assert,
  }) => {
    const user = await createUser()
    await enrollInDb(user, 'html')
    const id = await findLessonId('html', 'introduction')
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.get(`/api/lessons/${id}`)
    response.assertStatus(200)

    const lesson = response.body().data
    assert.equal(lesson.title, "C'est quoi HTML ?")
    assert.equal(lesson.quizPassScore, 80)
    assert.deepEqual(lesson.course, { slug: 'html', title: 'HTML' })
    assert.lengthOf(lesson.steps, 2)
    assert.equal(lesson.steps[1].codeLanguage, 'html')
    assert.lengthOf(lesson.quiz, 5)
    assert.lengthOf(lesson.quiz[0].options, 3)
    assert.deepEqual(Object.keys(lesson.quiz[0].options[0]), ['id', 'label'])

    const raw = JSON.stringify(response.body())
    for (const forbidden of ['explanation', ...SECRET_KEYS]) {
      assert.notInclude(raw, forbidden)
    }
  })

  test('leçon, niveau ou cours non publié → 404', async ({ client }) => {
    const user = await createUser()
    await enrollInDb(user, 'html')
    const browser = new BrowserSession(client)
    await login(browser)
    const html = await findCourse('html')

    const balises = await findLessonId('html', 'les-balises')
    await db.from('lessons').where('id', balises).update({ is_published: false })
    const unpublishedLesson = await browser.get(`/api/lessons/${balises}`)
    unpublishedLesson.assertStatus(404)

    const titres = await findLessonId('html', 'les-titres')
    await db.from('levels').where('course_id', html.id).update({ is_published: false })
    const unpublishedLevel = await browser.get(`/api/lessons/${titres}`)
    unpublishedLevel.assertStatus(404)

    await db.from('levels').where('course_id', html.id).update({ is_published: true })
    await db.from('courses').where('id', html.id).update({ is_published: false })
    const unpublishedCourse = await browser.get(`/api/lessons/${titres}`)
    unpublishedCourse.assertStatus(404)
  })

  test('changement de langue : cours caché (404) mais inscription conservée', async ({
    client,
    assert,
  }) => {
    const user = await createUser()
    await enrollInDb(user, 'html')
    const id = await findLessonId('html', 'introduction')
    const browser = new BrowserSession(client)
    await login(browser)

    await browser.put('/api/account/locale', { locale: 'en' })
    const hidden = await browser.get(`/api/lessons/${id}`)
    hidden.assertStatus(404)
    const catalogue = await browser.get('/api/courses')
    catalogue.assertBodyContains({ data: [{ title: 'HTML (English)', enrolled: false }] })

    const enrollments = await db.from('enrollments').where('user_id', user.id)
    assert.lengthOf(enrollments, 1, 'inscription conservée en base')

    await browser.put('/api/account/locale', { locale: 'fr' })
    const back = await browser.get(`/api/lessons/${id}`)
    back.assertStatus(200)
  })

  test('identifiant inconnu ou non numérique → 404', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const unknown = await browser.get('/api/lessons/999999')
    unknown.assertStatus(404)
    const notANumber = await browser.get('/api/lessons/abc')
    notANumber.assertStatus(404)
  })

  test('l’ordre des réponses est mélangé, avec toujours les mêmes réponses', async ({
    client,
    assert,
  }) => {
    const user = await createUser()
    await enrollInDb(user, 'html')
    const id = await findLessonId('html', 'introduction')
    const browser = new BrowserSession(client)
    await login(browser)

    // Question à 3 réponses : 6 ordres possibles. Sur 30 lectures, la
    // probabilité de toujours tomber sur le même ordre est infime (6^-29).
    const orders = new Set<string>()
    let firstIds: number[] = []
    for (let i = 0; i < 30; i++) {
      const response = await browser.get(`/api/lessons/${id}`)
      const ids: number[] = []
      for (const option of response.body().data.quiz[0].options) {
        ids.push(option.id)
      }
      orders.add(ids.join(','))
      if (i === 0) {
        firstIds = ids
      }
      assert.sameMembers(ids, firstIds)
    }
    assert.isAbove(orders.size, 1)
  })
})
