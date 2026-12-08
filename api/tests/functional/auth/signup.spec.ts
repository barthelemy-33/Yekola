import { test } from '@japa/runner'
import User from '#models/user'
import hash from '@adonisjs/core/services/hash'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, PASSWORD, signupPayload } from '#tests/helpers/auth'

test.group('Auth | inscription', (group) => {
  isolateEachTest(group)

  test('201 et utilisateur connecté directement', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post('/api/auth/signup', signupPayload())
    response.assertStatus(201)
    response.assertBodyContains({ data: { fullName: 'Awa Mbuyi', email: 'awa@yekola.dev' } })

    const me = await browser.get('/api/auth/me')
    me.assertStatus(200)
    me.assertBodyContains({ data: { email: 'awa@yekola.dev', onboardingCompletedAt: null } })
  })

  test("sans locale, la langue vaut 'fr'", async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post('/api/auth/signup', signupPayload())
    response.assertStatus(201)
    response.assertBodyContains({ data: { locale: 'fr' } })

    const user = await User.findByOrFail('email', 'awa@yekola.dev')
    assert.equal(user.locale, 'fr')
  })

  test("avec locale: 'en', la langue vaut 'en'", async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post('/api/auth/signup', signupPayload({ locale: 'en' }))
    response.assertStatus(201)
    response.assertBodyContains({ data: { locale: 'en' } })

    const me = await browser.get('/api/auth/me')
    me.assertBodyContains({ data: { locale: 'en' } })

    const user = await User.findByOrFail('email', 'awa@yekola.dev')
    assert.equal(user.locale, 'en')
  })

  test('locale inconnue → 422 et aucun compte créé', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post('/api/auth/signup', signupPayload({ locale: 'de' }))
    response.assertStatus(422)
    response.assertBodyContains({ errors: [{ field: 'locale' }] })

    assert.isNull(await User.findBy('email', 'awa@yekola.dev'))
  })

  test('le mot de passe est haché en base et jamais renvoyé', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post('/api/auth/signup', signupPayload())
    assert.notProperty(response.body().data, 'password')

    const user = await User.findByOrFail('email', 'awa@yekola.dev')
    assert.notEqual(user.password, PASSWORD)
    assert.isTrue(await hash.verify(user.password!, PASSWORD))
  })

  test("l'email est enregistré en minuscules", async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post(
      '/api/auth/signup',
      signupPayload({ email: '  Awa@Yekola.DEV ' })
    )
    response.assertStatus(201)
    response.assertBodyContains({ data: { email: 'awa@yekola.dev' } })
  })

  test('email déjà pris → 422', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post(
      '/api/auth/signup',
      signupPayload({ email: 'AWA@yekola.dev' })
    )
    response.assertStatus(422)
    response.assertBodyContains({ errors: [{ field: 'email', rule: 'database.unique' }] })
  })

  test('mot de passe trop court → 422', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post(
      '/api/auth/signup',
      signupPayload({ password: 'court', passwordConfirmation: 'court' })
    )
    response.assertStatus(422)
    response.assertBodyContains({ errors: [{ field: 'password' }] })
  })

  test('confirmation différente → 422', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post(
      '/api/auth/signup',
      signupPayload({ passwordConfirmation: 'autrechose123' })
    )
    response.assertStatus(422)
    response.assertBodyContains({ errors: [{ field: 'passwordConfirmation' }] })
  })
})
