import { test } from '@japa/runner'
import User from '#models/user'
import {
  ONBOARDING_DAILY_MINUTES,
  ONBOARDING_EXPERIENCES,
  ONBOARDING_GOALS,
  ONBOARDING_SOURCES,
} from '#types/onboarding'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login } from '#tests/helpers/auth'

const FULL_ANSWERS = {
  goal: 'trouver_emploi',
  experience: 'jamais',
  dailyMinutes: 10,
  source: 'whatsapp',
}

async function loggedIn(client: ConstructorParameters<typeof BrowserSession>[0]) {
  await createUser()
  const browser = new BrowserSession(client)
  await login(browser)
  return browser
}

async function reloadUser() {
  return User.findByOrFail('email', 'awa@yekola.dev')
}

test.group('Onboarding | accès', (group) => {
  isolateEachTest(group)

  test('non connecté → 401 sur GET et PUT', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const get = await browser.get('/api/onboarding')
    get.assertStatus(401)
    const put = await browser.put('/api/onboarding', FULL_ANSWERS)
    put.assertStatus(401)
  })

  test('PUT sans token CSRF → 403', async ({ client, assert }) => {
    const browser = await loggedIn(client)

    const response = await browser.put('/api/onboarding', FULL_ANSWERS, { csrfToken: '' })
    response.assertStatus(403)

    const user = await reloadUser()
    assert.isNull(user.onboardingCompletedAt)
  })
})

test.group('Onboarding | GET /api/onboarding', (group) => {
  isolateEachTest(group)

  test('renvoie les réponses (vides au départ) et les valeurs acceptées', async ({ client }) => {
    const browser = await loggedIn(client)

    const response = await browser.get('/api/onboarding')
    response.assertStatus(200)
    response.assertBody({
      data: {
        answers: {
          goal: null,
          experience: null,
          dailyMinutes: null,
          source: null,
          completedAt: null,
        },
        choices: {
          goal: [...ONBOARDING_GOALS],
          experience: [...ONBOARDING_EXPERIENCES],
          dailyMinutes: [...ONBOARDING_DAILY_MINUTES],
          source: [...ONBOARDING_SOURCES],
        },
      },
    })
  })
})

test.group('Onboarding | PUT /api/onboarding', (group) => {
  isolateEachTest(group)

  test('réponses complètes : enregistrées et onboarding terminé', async ({ client, assert }) => {
    const browser = await loggedIn(client)

    const response = await browser.put('/api/onboarding', FULL_ANSWERS)
    response.assertStatus(200)
    response.assertBodyContains({ data: { answers: FULL_ANSWERS } })
    assert.isString(response.body().data.answers.completedAt)

    const user = await reloadUser()
    assert.equal(user.onboardingGoal, 'trouver_emploi')
    assert.equal(user.onboardingExperience, 'jamais')
    assert.equal(user.onboardingDailyMinutes, 10)
    assert.equal(user.onboardingSource, 'whatsapp')
    assert.isNotNull(user.onboardingCompletedAt)

    const me = await browser.get('/api/auth/me')
    assert.isString(me.body().data.onboardingCompletedAt)
  })

  test('réponses partielles : les champs absents valent null', async ({ client, assert }) => {
    const browser = await loggedIn(client)

    const response = await browser.put('/api/onboarding', { goal: 'changer_de_metier' })
    response.assertStatus(200)

    const user = await reloadUser()
    assert.equal(user.onboardingGoal, 'changer_de_metier')
    assert.isNull(user.onboardingExperience)
    assert.isNull(user.onboardingDailyMinutes)
    assert.isNull(user.onboardingSource)
    assert.isNotNull(user.onboardingCompletedAt)
  })

  test('questions passées (corps vide) : onboarding terminé, tout à null', async ({
    client,
    assert,
  }) => {
    const browser = await loggedIn(client)

    const response = await browser.put('/api/onboarding', {})
    response.assertStatus(200)
    response.assertBodyContains({
      data: { answers: { goal: null, experience: null, dailyMinutes: null, source: null } },
    })

    const user = await reloadUser()
    assert.isNotNull(user.onboardingCompletedAt)
    assert.isNull(user.onboardingGoal)
  })

  test('deuxième PUT : réponses remplacées, completed_at garde sa première date', async ({
    client,
    assert,
  }) => {
    const browser = await loggedIn(client)
    await browser.put('/api/onboarding', FULL_ANSWERS)
    const first = await reloadUser()

    const response = await browser.put('/api/onboarding', { source: 'telegram' })
    response.assertStatus(200)

    const second = await reloadUser()
    assert.equal(second.onboardingSource, 'telegram')
    assert.isNull(second.onboardingGoal, 'remplacement complet')
    assert.equal(second.onboardingCompletedAt!.toMillis(), first.onboardingCompletedAt!.toMillis())
  })

  test('role et locale envoyés dans le corps sont ignorés', async ({ client, assert }) => {
    const browser = await loggedIn(client)

    const response = await browser.put('/api/onboarding', {
      ...FULL_ANSWERS,
      role: 'admin',
      locale: 'en',
    })
    response.assertStatus(200)

    const user = await reloadUser()
    assert.equal(user.role, 'user')
    assert.equal(user.locale, 'fr')
  })

  const INVALID = [
    { field: 'goal', value: 'devenir_riche' },
    { field: 'experience', value: 'expert' },
    { field: 'dailyMinutes', value: 7 },
    { field: 'dailyMinutes', value: '10' },
    { field: 'source', value: 'radio' },
  ]
  for (const invalid of INVALID) {
    test(`${invalid.field} = ${JSON.stringify(invalid.value)} → 422, rien n'est enregistré`, async ({
      client,
      assert,
    }) => {
      const browser = await loggedIn(client)

      const response = await browser.put('/api/onboarding', {
        ...FULL_ANSWERS,
        [invalid.field]: invalid.value,
      })
      response.assertStatus(422)
      response.assertBodyContains({ errors: [{ field: invalid.field }] })

      const user = await reloadUser()
      assert.isNull(user.onboardingCompletedAt)
      assert.isNull(user.onboardingGoal)
    })
  }
})
