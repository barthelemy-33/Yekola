import { test } from '@japa/runner'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login, signupPayload } from '#tests/helpers/auth'

function firstMessage(response: { body(): any }) {
  return response.body().errors[0].message as string
}

test.group('Messages | français et anglais', (group) => {
  isolateEachTest(group)

  test('sans langue indiquée : français par défaut', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    const response = await browser.get('/api/courses/inconnu')
    response.assertStatus(404)
    assert.equal(firstMessage(response), 'Cours introuvable.')
    response.assertBodyContains({ errors: [{ code: 'E_NOT_FOUND' }] })
  })

  test('Accept-Language anglais : messages en anglais, même code', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    browser.language = 'en-US,en;q=0.9'
    const response = await browser.get('/api/courses/inconnu')
    assert.equal(firstMessage(response), 'Course not found.')
    response.assertBodyContains({ errors: [{ code: 'E_NOT_FOUND' }] })
  })

  test('langue non prise en charge : français', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    browser.language = 'es-ES,es;q=0.9'
    const response = await browser.get('/api/courses/inconnu')
    assert.equal(firstMessage(response), 'Cours introuvable.')
  })

  test('utilisateur connecté : la langue du compte passe avant le navigateur', async ({
    client,
    assert,
  }) => {
    const user = await createUser()
    user.locale = 'en'
    await user.save()
    const browser = new BrowserSession(client)
    browser.language = 'fr'
    await login(browser)

    const response = await browser.get('/api/courses/inconnu')
    assert.equal(firstMessage(response), 'Course not found.')
  })

  test('validation : messages traduits, avec le nom du champ', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const fr = await browser.post('/api/auth/signup', signupPayload({ fullName: '' }))
    fr.assertStatus(422)
    assert.include(JSON.stringify(fr.body()), 'Le champ « nom complet »')

    browser.language = 'en'
    const en = await browser.post('/api/auth/signup', signupPayload({ fullName: '' }))
    assert.include(JSON.stringify(en.body()), 'The “full name” field')
  })

  test('validation : email déjà utilisé et confirmation différente', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    const response = await browser.post(
      '/api/auth/signup',
      signupPayload({ passwordConfirmation: 'autrechose123' })
    )
    const text = JSON.stringify(response.body())
    assert.include(text, 'Un compte existe déjà avec cet email.')
    assert.include(text, 'Les deux mots de passe ne sont pas identiques.')
  })

  test('identifiants invalides : traduits', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const fr = await browser.post('/api/auth/login', { email: 'awa@yekola.dev', password: 'faux' })
    fr.assertStatus(400)
    assert.equal(firstMessage(fr), 'Email ou mot de passe incorrect.')

    browser.language = 'en'
    const en = await browser.post('/api/auth/login', { email: 'awa@yekola.dev', password: 'faux' })
    assert.equal(firstMessage(en), 'Incorrect email or password.')
  })

  test('non connecté : traduit', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    const response = await browser.get('/api/auth/me')
    response.assertStatus(401)
    assert.equal(firstMessage(response), 'Connecte-toi pour continuer.')
  })

  test('CSRF (avant le choix de la langue) : traduit avec Accept-Language', async ({
    client,
    assert,
  }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    browser.language = 'en'
    const response = await browser.post('/api/auth/signup', signupPayload(), { csrfToken: '' })
    response.assertStatus(403)
    assert.equal(firstMessage(response), 'The page has expired. Reload it, then try again.')
    response.assertBodyContains({ errors: [{ code: 'E_BAD_CSRF_TOKEN' }] })
  })

  test('trop de tentatives : traduit, avec le nombre de secondes', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    let last = await browser.post('/api/auth/login', { email: 'awa@yekola.dev', password: 'faux' })
    for (let i = 0; i < 6; i++) {
      last = await browser.post('/api/auth/login', { email: 'awa@yekola.dev', password: 'faux' })
    }
    last.assertStatus(429)
    assert.match(firstMessage(last), /^Trop de tentatives\. Réessaie dans \d+ secondes?\.$/)
    assert.isNumber(last.body().errors[0].retryAfter)
  })
})
