import { test } from '@japa/runner'
import mail from '@adonisjs/mail/services/main'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login, PASSWORD, signupPayload } from '#tests/helpers/auth'
import { lastCode, NEW_PASSWORD, verifiedUser } from '#tests/helpers/account'

type Client = ConstructorParameters<typeof BrowserSession>[0]

/**
 * Une erreur de validation traduite ne doit jamais modifier le validateur :
 * la requête suivante doit être validée exactement comme la première.
 *
 * Garde-fou contre un bogue réel (étape 10) : le fournisseur de messages
 * d'@adonisjs/i18n modifiait l'option `otherField` de la règle sameAs,
 * partagée par tout le serveur. Après une seule erreur, plus aucune
 * inscription ne passait. Chaque scénario envoie donc des requêtes fausses
 * (dans les deux langues), puis une requête correcte.
 */
async function browserIn(client: Client, language: 'fr' | 'en') {
  const browser = new BrowserSession(client)
  browser.language = language
  await browser.fetchCsrfToken()
  return browser
}

/**
 * Deux erreurs traduites (anglais puis français) sur la même route.
 */
async function failTwice(
  client: Client,
  send: (browser: BrowserSession) => Promise<{ status(): number }>
) {
  for (const language of ['en', 'fr'] as const) {
    const browser = await browserIn(client, language)
    const response = await send(browser)
    if (response.status() !== 422) {
      throw new Error(`Erreur de validation attendue (422), reçu ${response.status()}`)
    }
  }
}

test.group('Validation | aucun effet d’une requête sur la suivante', (group) => {
  isolateEachTest(group)
  group.each.setup(() => {
    mail.fake()
  })

  test('inscription : confirmation différente, puis inscription correcte', async ({ client }) => {
    await failTwice(client, (browser) =>
      browser.post('/api/auth/signup', signupPayload({ passwordConfirmation: 'autrechose123' }))
    )

    const browser = await browserIn(client, 'fr')
    const valid = await browser.post('/api/auth/signup', signupPayload())

    valid.assertStatus(201)
  })

  test('inscription : plusieurs règles en erreur, puis inscription correcte', async ({
    client,
  }) => {
    await failTwice(client, (browser) =>
      browser.post('/api/auth/signup', {
        fullName: 'A',
        email: 'pas-un-email',
        password: 'court',
        passwordConfirmation: 'autre',
        locale: 'de',
      })
    )

    const browser = await browserIn(client, 'en')
    const valid = await browser.post('/api/auth/signup', signupPayload())

    valid.assertStatus(201)
  })

  test('réinitialisation : confirmation différente, puis réinitialisation correcte', async ({
    client,
  }) => {
    const { mails } = mail.fake()
    await createUser()
    const asker = await browserIn(client, 'fr')
    await asker.post('/api/auth/password/forgot', { email: 'awa@yekola.dev' })
    const code = lastCode(mails, 'reset_password')

    await failTwice(client, (browser) =>
      browser.post('/api/auth/password/reset', {
        email: 'awa@yekola.dev',
        code,
        password: NEW_PASSWORD,
        passwordConfirmation: 'autrechose123',
      })
    )

    const browser = await browserIn(client, 'fr')
    const valid = await browser.post('/api/auth/password/reset', {
      email: 'awa@yekola.dev',
      code,
      password: NEW_PASSWORD,
      passwordConfirmation: NEW_PASSWORD,
    })
    valid.assertStatus(200)
  })

  test('changement de mot de passe : confirmation différente, puis changement correct', async ({
    client,
  }) => {
    await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)

    for (const language of ['en', 'fr'] as const) {
      browser.language = language
      const mismatch = await browser.put('/api/account/password', {
        currentPassword: PASSWORD,
        password: NEW_PASSWORD,
        passwordConfirmation: 'autrechose123',
      })
      mismatch.assertStatus(422)
    }
    const valid = await browser.put('/api/account/password', {
      currentPassword: PASSWORD,
      password: NEW_PASSWORD,
      passwordConfirmation: NEW_PASSWORD,
    })

    valid.assertStatus(200)
  })

  test('connexion : champs invalides, puis connexion correcte', async ({ client }) => {
    await createUser()
    await failTwice(client, (browser) =>
      browser.post('/api/auth/login', { email: 'pas-un-email', password: '' })
    )

    const browser = await browserIn(client, 'fr')
    const valid = await browser.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: PASSWORD,
    })

    valid.assertStatus(200)
  })

  test('changement d’email : email invalide, puis changement correct', async ({ client }) => {
    await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)

    for (const language of ['en', 'fr'] as const) {
      browser.language = language
      const invalid = await browser.put('/api/account/email', {
        email: 'pas-un-email',
        password: PASSWORD,
      })
      invalid.assertStatus(422)
    }
    const valid = await browser.put('/api/account/email', {
      email: 'nouvelle@yekola.dev',
      password: PASSWORD,
    })

    valid.assertStatus(200)
  })

  test('les messages restent traduits après plusieurs erreurs', async ({ client, assert }) => {
    await failTwice(client, (browser) =>
      browser.post('/api/auth/signup', signupPayload({ passwordConfirmation: 'autrechose123' }))
    )

    const french = await browserIn(client, 'fr')
    const english = await browserIn(client, 'en')
    const frResponse = await french.post(
      '/api/auth/signup',
      signupPayload({ passwordConfirmation: 'autrechose123' })
    )
    const enResponse = await english.post(
      '/api/auth/signup',
      signupPayload({ passwordConfirmation: 'autrechose123' })
    )

    assert.equal(
      frResponse.body().errors[0].message,
      'Les deux mots de passe ne sont pas identiques.'
    )
    assert.notEqual(enResponse.body().errors[0].message, frResponse.body().errors[0].message)
  })
})
