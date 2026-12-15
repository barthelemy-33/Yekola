import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login } from '#tests/helpers/auth'
import { enrollInDb, findLessonId, seedCatalogue } from '#tests/helpers/catalogue'
import { enrollByApi, startGuest } from '#tests/helpers/guests'
import { MIN_CLIENT_VERSION } from '#middleware/client_version_middleware'

/**
 * App installée (PWA) : un téléphone peut garder un ancien front. L'API
 * reconnaît un front trop ancien, et le préchargement d'une leçon pour le
 * hors ligne ne change rien à la progression.
 */
test.group('PWA | version du front', (group) => {
  isolateEachTest(group)

  test('front à jour, ou sans en-tête (outils, liens) → la requête passe', async ({ client }) => {
    const browser = new BrowserSession(client)
    const current = await browser.get('/api/csrf-token', {
      headers: { 'X-Yekola-Client': String(MIN_CLIENT_VERSION) },
    })
    current.assertStatus(200)
    const newer = await browser.get('/api/csrf-token', {
      headers: { 'X-Yekola-Client': String(MIN_CLIENT_VERSION + 1) },
    })
    newer.assertStatus(200)
    const none = await browser.get('/api/csrf-token')
    none.assertStatus(200)
  })

  test('front trop ancien ou version illisible → 426 E_CLIENT_OUTDATED, traduit', async ({
    client,
    assert,
  }) => {
    const browser = new BrowserSession(client)
    for (const version of [String(MIN_CLIENT_VERSION - 1), 'abc', '1.5']) {
      const response = await browser.get('/api/courses', {
        headers: { 'X-Yekola-Client': version, 'Accept-Language': 'fr' },
      })
      response.assertStatus(426)
      response.assertBodyContains({ errors: [{ code: 'E_CLIENT_OUTDATED' }] })
      assert.include(response.body().errors[0].message, 'nouvelle version')
    }
  })

  test('front trop ancien : refusé aussi avant une écriture (rien n’est enregistré)', async ({
    client,
  }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    const response = await browser.post(
      '/api/auth/login',
      { email: 'awa@yekola.dev', password: 'motdepasse123' },
      { headers: { 'X-Yekola-Client': '0' } }
    )
    response.assertStatus(426)
    const me = await browser.get('/api/auth/me')
    me.assertStatus(401)
  })
})

test.group('PWA | préchargement de la prochaine leçon', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedCatalogue())

  async function opened(userId: number, lessonId: number) {
    return db.from('user_progress').where('user_id', userId).where('lesson_id', lessonId).first()
  }

  test('élève : même contenu, mais la leçon n’est pas marquée « déjà ouverte »', async ({
    client,
    assert,
  }) => {
    const user = await createUser()
    await enrollInDb(user, 'html')
    const id = await findLessonId('html', 'introduction')
    const browser = new BrowserSession(client)
    await login(browser)

    const prefetched = await browser.get(`/api/lessons/${id}`, {
      headers: { 'X-Yekola-Prefetch': '1' },
    })
    prefetched.assertStatus(200)
    assert.equal(prefetched.body().data.id, id)
    assert.lengthOf(prefetched.body().data.steps, 2)
    assert.isNull(await opened(user.id, id))

    const shown = await browser.get(`/api/lessons/${id}`)
    shown.assertStatus(200)
    assert.isNotNull(await opened(user.id, id))
  })

  test('élève : les verrous s’appliquent au préchargement', async ({ client }) => {
    await createUser()
    const id = await findLessonId('html', 'introduction')
    const browser = new BrowserSession(client)
    await login(browser)
    const response = await browser.get(`/api/lessons/${id}`, {
      headers: { 'X-Yekola-Prefetch': '1' },
    })
    response.assertStatus(403)
  })

  test('invité : 204 sans contenu, et ses 2 leçons d’essai restent entières', async ({
    client,
    assert,
  }) => {
    const { browser, guest } = await startGuest(client)
    await enrollByApi(browser, 'html')
    const id = await findLessonId('html', 'introduction')

    const response = await browser.get(`/api/lessons/${id}`, {
      headers: { 'X-Yekola-Prefetch': '1' },
    })
    response.assertStatus(204)
    assert.isNull(await opened(guest.id, id))
    const me = await browser.get('/api/auth/me')
    assert.equal(me.body().data.guestLessonsLeft, 2)
  })
})
