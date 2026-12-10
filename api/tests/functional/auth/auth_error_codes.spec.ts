import { test } from '@japa/runner'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest } from '#tests/helpers/auth'

/**
 * Le front affiche les erreurs de connexion d'après leur code :
 * il doit toujours être présent, avec un message traduit.
 */
test.group('Auth | codes des erreurs de connexion', (group) => {
  isolateEachTest(group)

  test('mauvais mot de passe : 400 E_INVALID_CREDENTIALS, en français', async ({ client }) => {
    await createUser()
    const browser = new BrowserSession(client)
    browser.language = 'fr'
    await browser.fetchCsrfToken()

    const response = await browser.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: 'mauvais',
    })

    response.assertStatus(400)
    response.assertBody({
      errors: [{ code: 'E_INVALID_CREDENTIALS', message: 'Email ou mot de passe incorrect.' }],
    })
  })

  test('email inconnu : même réponse, en anglais', async ({ client }) => {
    const browser = new BrowserSession(client)
    browser.language = 'en'
    await browser.fetchCsrfToken()

    const response = await browser.post('/api/auth/login', {
      email: 'personne@yekola.dev',
      password: 'mauvais',
    })

    response.assertStatus(400)
    response.assertBody({
      errors: [{ code: 'E_INVALID_CREDENTIALS', message: 'Incorrect email or password.' }],
    })
  })

  test('pas connecté : 401 E_UNAUTHORIZED_ACCESS, traduit', async ({ client }) => {
    const browser = new BrowserSession(client)
    browser.language = 'fr'
    const fr = await browser.get('/api/auth/me')
    fr.assertStatus(401)
    fr.assertBody({
      errors: [{ code: 'E_UNAUTHORIZED_ACCESS', message: 'Connecte-toi pour continuer.' }],
    })

    browser.language = 'en'
    const en = await browser.get('/api/auth/me')
    en.assertStatus(401)
    en.assertBody({ errors: [{ code: 'E_UNAUTHORIZED_ACCESS', message: 'Log in to continue.' }] })
  })
})
