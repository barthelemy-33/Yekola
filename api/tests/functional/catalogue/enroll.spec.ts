import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login } from '#tests/helpers/auth'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import { seedCatalogue, setLocale } from '#tests/helpers/catalogue'

async function countEnrollments() {
  const rows = await db.from('enrollments').count('* as total')
  return Number(rows[0].total)
}

test.group('Catalogue | POST /api/courses/:slug/enroll', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedCatalogue())

  test('visiteur → 401 (le front l’envoie vers l’inscription)', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post('/api/courses/html/enroll')
    response.assertStatus(401)
    assert.equal(await countEnrollments(), 0)
  })

  test('sans token CSRF → 403', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.post('/api/courses/html/enroll', {}, { csrfToken: '' })
    response.assertStatus(403)
    assert.equal(await countEnrollments(), 0)
  })

  test('201 puis 200 : une seule inscription en base', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const first = await browser.post('/api/courses/html/enroll')
    first.assertStatus(201)
    first.assertBodyContains({ data: { course: 'html', enrolled: true } })

    const second = await browser.post('/api/courses/html/enroll')
    second.assertStatus(200)
    assert.equal(second.body().data.startedAt, first.body().data.startedAt)

    assert.equal(await countEnrollments(), 1)

    const catalogue = await browser.get('/api/courses')
    catalogue.assertBodyContains({ data: [{ slug: 'html', enrolled: true }] })
  })

  test('cours non publié, inconnu ou de l’autre langue → 404', async ({ client, assert }) => {
    const user = await createUser()
    await setLocale(user, 'en')
    const browser = new BrowserSession(client)
    await login(browser)

    const unpublished = await browser.post('/api/courses/js/enroll')
    unpublished.assertStatus(404)
    const unknown = await browser.post('/api/courses/python/enroll')
    unknown.assertStatus(404)
    // css n'existe qu'en français
    const otherLanguage = await browser.post('/api/courses/css/enroll')
    otherLanguage.assertStatus(404)

    assert.equal(await countEnrollments(), 0)
  })
})

/**
 * Requêtes RÉELLEMENT simultanées : ce groupe n'utilise pas la transaction
 * globale des autres tests (où toutes les requêtes partagent une seule
 * connexion). Les données sont écrites pour de vrai, chaque requête a sa
 * propre connexion, et la base est vidée après chaque test.
 */
test.group('Catalogue | double clic, requêtes réellement simultanées', (group) => {
  group.each.setup(async () => {
    const cleanup = await testUtils.db().truncate()
    await cleanup()
    await limiter.clear()
    return cleanup
  })
  group.each.setup(() => seedCatalogue())

  test('5 clics simultanés pour 3 élèves : une seule inscription chacun', async ({
    client,
    assert,
  }) => {
    for (const email of ['awa@yekola.dev', 'bob@yekola.dev', 'chantal@yekola.dev']) {
      await createUser(email)
      const browser = new BrowserSession(client)
      await login(browser, email)

      const requests = []
      for (let i = 0; i < 5; i++) {
        requests.push(browser.post('/api/courses/html/enroll'))
      }
      const responses = await Promise.all(requests)

      const statuses: number[] = []
      for (const response of responses) {
        statuses.push(response.status())
      }
      assert.sameMembers(statuses, [201, 200, 200, 200, 200], email)
    }
    assert.equal(await countEnrollments(), 3)
  })
})
