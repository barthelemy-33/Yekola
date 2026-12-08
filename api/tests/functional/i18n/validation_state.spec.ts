import { test } from '@japa/runner'
import { BrowserSession } from '#tests/helpers/browser_session'
import { isolateEachTest, PASSWORD, signupPayload } from '#tests/helpers/auth'

/**
 * Une erreur de validation traduite ne doit jamais modifier le validateur :
 * la requête suivante doit être validée exactement comme la première.
 */
test.group('Validation | aucun effet d’une requête sur la suivante', (group) => {
  isolateEachTest(group)

  test('confirmation différente, puis inscription correcte : acceptée', async ({ client }) => {
    const first = new BrowserSession(client)
    await first.fetchCsrfToken()
    const mismatch = await first.post(
      '/api/auth/signup',
      signupPayload({ passwordConfirmation: 'autrechose123' })
    )
    mismatch.assertStatus(422)

    const second = new BrowserSession(client)
    await second.fetchCsrfToken()
    const valid = await second.post('/api/auth/signup', signupPayload())

    valid.assertStatus(201)
  })

  test('idem en anglais, puis en français', async ({ client }) => {
    const english = new BrowserSession(client)
    english.language = 'en'
    await english.fetchCsrfToken()
    await english.post('/api/auth/signup', signupPayload({ passwordConfirmation: 'other12345' }))

    const french = new BrowserSession(client)
    await french.fetchCsrfToken()
    const mismatch = await french.post(
      '/api/auth/signup',
      signupPayload({ email: 'deux@yekola.dev', passwordConfirmation: 'autre12345' })
    )
    const valid = await french.post(
      '/api/auth/signup',
      signupPayload({
        email: 'deux@yekola.dev',
        password: PASSWORD,
        passwordConfirmation: PASSWORD,
      })
    )

    mismatch.assertStatus(422)
    valid.assertStatus(201)
  })
})
