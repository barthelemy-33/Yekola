import { test } from '@japa/runner'
import UserProgress from '#models/user_progress'
import { BrowserSession } from '#tests/helpers/browser_session'
import { isolateEachTest, login } from '#tests/helpers/auth'
import { verifiedUser } from '#tests/helpers/account'
import { SECRET_KEYS, enrollInDb } from '#tests/helpers/catalogue'
import {
  HTML_SOLUTION,
  JS_SOLUTION,
  completeLessonsInDb,
  exerciseIdOf,
  seedThreeLevels,
  validateLevelInDb,
} from '#tests/helpers/exercises'
import type { Difficulty } from '#types/content'

type Client = ConstructorParameters<typeof BrowserSession>[0]

async function enrolledStudent(client: Client, email = 'awa@yekola.dev') {
  const user = await verifiedUser(email)
  await enrollInDb(user, 'html')
  const browser = new BrowserSession(client)
  await login(browser, email)
  return { user, browser }
}

async function submit(browser: BrowserSession, difficulty: Difficulty, code: string) {
  const id = await exerciseIdOf(difficulty)
  return browser.post(`/api/exercises/${id}/submit`, { code })
}

function progressOf(userId: number, exerciseId: number) {
  return UserProgress.query()
    .where({ user_id: userId, level_exercise_id: exerciseId })
    .firstOrFail()
}

test.group('Exercices | soumission : accès et validation', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedThreeLevels())

  test('visiteur → 401, sans CSRF → 403, pas inscrit → 403 E_NOT_ENROLLED', async ({ client }) => {
    const id = await exerciseIdOf('debutant')
    const visitor = new BrowserSession(client)
    await visitor.fetchCsrfToken()
    const anonymous = await visitor.post(`/api/exercises/${id}/submit`, { code: HTML_SOLUTION })
    anonymous.assertStatus(401)

    await verifiedUser('bob@yekola.dev')
    const stranger = new BrowserSession(client)
    await login(stranger, 'bob@yekola.dev')
    const notEnrolled = await stranger.post(`/api/exercises/${id}/submit`, { code: HTML_SOLUTION })
    notEnrolled.assertStatus(403)
    notEnrolled.assertBodyContains({ errors: [{ code: 'E_NOT_ENROLLED' }] })

    const { browser } = await enrolledStudent(client)
    const noCsrf = await browser.post(
      `/api/exercises/${id}/submit`,
      { code: HTML_SOLUTION },
      { csrfToken: '' }
    )
    noCsrf.assertStatus(403)
  })

  test('niveau verrouillé → 403 E_LOCKED', async ({ client }) => {
    const { browser } = await enrolledStudent(client)
    const response = await submit(browser, 'intermediaire', JS_SOLUTION)
    response.assertStatus(403)
    response.assertBodyContains({ errors: [{ code: 'E_LOCKED' }] })
  })

  test('code absent, non textuel ou trop long → 422, rien enregistré', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await enrolledStudent(client)
    const id = await exerciseIdOf('debutant')

    const missing = await browser.post(`/api/exercises/${id}/submit`, {})
    missing.assertStatus(422)
    const notText = await browser.post(`/api/exercises/${id}/submit`, { code: 42 })
    notText.assertStatus(422)
    const tooLong = await browser.post(`/api/exercises/${id}/submit`, { code: 'x'.repeat(20_001) })
    tooLong.assertStatus(422)

    const rows = await UserProgress.query().where('user_id', user.id)
    assert.lengthOf(rows, 0)
  })
})

test.group('Exercices | soumission : correction', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedThreeLevels())

  test('HTML réussi : 100 %, aucune solution ni paramètre renvoyé', async ({ client, assert }) => {
    const { browser } = await enrolledStudent(client)
    const response = await submit(browser, 'debutant', HTML_SOLUTION)

    response.assertStatus(200)
    const result = response.body().data
    assert.isTrue(result.passed)
    assert.equal(result.score, 100)
    assert.equal(result.passScore, 70)
    assert.deepEqual(result.results, [
      { label: 'Un titre <h1> contient « Bonjour Yekola »', passed: true },
      { label: 'Un paragraphe <p> existe', passed: true },
    ])
    assert.isNull(result.error)

    const raw = JSON.stringify(response.body())
    for (const forbidden of [...SECRET_KEYS, 'selector', 'kind', 'Je m’appelle Awa et']) {
      assert.notInclude(raw, forbidden)
    }
  })

  test('HTML raté (50 %) : indice seulement pour la vérification ratée', async ({
    client,
    assert,
  }) => {
    const { browser } = await enrolledStudent(client)
    const response = await submit(browser, 'debutant', '<h1>Bonjour Yekola</h1>')

    const result = response.body().data
    assert.isFalse(result.passed)
    assert.equal(result.score, 50)
    assert.deepEqual(result.results, [
      { label: 'Un titre <h1> contient « Bonjour Yekola »', passed: true },
      {
        label: 'Un paragraphe <p> existe',
        passed: false,
        hint: 'Un paragraphe s’écrit avec <p>…</p>.',
      },
    ])
    assert.isFalse(result.level.validated)
  })

  test('JS : seuil de 70 % (3/4 réussit, 2/4 échoue)', async ({ client, assert }) => {
    const { user, browser } = await enrolledStudent(client)
    await validateLevelInDb(user.id, 'debutant')

    // add correct, total correct, mais affichage différent : 3/4 = 75 %
    const threeOfFour = await submit(
      browser,
      'intermediaire',
      'function add(a, b) { return a + b }\nconst total = add(2, 3)\nconsole.log(total)'
    )
    assert.isTrue(threeOfFour.body().data.passed)
    assert.equal(threeOfFour.body().data.score, 75)

    // add faux pour les négatifs et pas d'affichage : 2/4 = 50 %
    const twoOfFour = await submit(
      browser,
      'intermediaire',
      'function add(a, b) { return Math.abs(a) + b }\nconst total = 5'
    )
    assert.isFalse(twoOfFour.body().data.passed)
    assert.equal(twoOfFour.body().data.score, 50)
    assert.deepEqual(twoOfFour.body().data.results[1], {
      label: 'add(-1, 1) renvoie 0',
      passed: false,
      hint: 'Pense aux nombres négatifs.',
    })
  })

  test('JS : erreur de l’élève renvoyée, boucle infinie arrêtée', async ({ client, assert }) => {
    const { user, browser } = await enrolledStudent(client)
    await validateLevelInDb(user.id, 'debutant')

    const syntax = await submit(browser, 'intermediaire', 'function add(a, b) {')
    assert.equal(syntax.body().data.error.type, 'syntax')
    assert.equal(syntax.body().data.score, 0)

    const loop = await submit(browser, 'intermediaire', 'while (true) {}')
    loop.assertStatus(200)
    assert.equal(loop.body().data.error.type, 'timeout')
  })

  test('CSS : réussi et raté', async ({ client, assert }) => {
    const { user, browser } = await enrolledStudent(client)
    await validateLevelInDb(user.id, 'debutant')
    await validateLevelInDb(user.id, 'intermediaire')

    const pass = await submit(browser, 'difficile', 'h1 { color: #FF0000 }')
    assert.isTrue(pass.body().data.passed)
    const fail = await submit(browser, 'difficile', 'h1 { color: blue }')
    assert.isFalse(fail.body().data.passed)
  })
})

test.group('Exercices | soumission : progression et saut de niveau', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedThreeLevels())

  test('tentatives, meilleur score, dernier code, completed_at conservé', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await enrolledStudent(client)
    const id = await exerciseIdOf('debutant')

    await submit(browser, 'debutant', '<h1>Bonjour Yekola</h1>')
    const pass = await submit(browser, 'debutant', HTML_SOLUTION)
    const completedAt = pass.body().data.progress.completedAt
    const again = await submit(browser, 'debutant', '<p>oups</p>')

    assert.deepEqual(again.body().data.progress, { attempts: 3, bestScore: 100, completedAt })
    const row = await progressOf(user.id, id)
    assert.equal(row.lastCode, '<p>oups</p>')

    const show = await browser.get(`/api/exercises/${id}`)
    assert.equal(show.body().data.progress.lastCode, '<p>oups</p>')
  })

  test('réussi sans les leçons : niveau « sauté par test », le suivant s’ouvre', async ({
    client,
    assert,
  }) => {
    const { browser } = await enrolledStudent(client)

    const response = await submit(browser, 'debutant', HTML_SOLUTION)
    assert.deepEqual(response.body().data.level, {
      validated: true,
      validationMethod: 'saute_par_test',
    })

    const next = await browser.get(`/api/exercises/${await exerciseIdOf('intermediaire')}`)
    next.assertStatus(200)
    const afterNext = await browser.get(`/api/exercises/${await exerciseIdOf('difficile')}`)
    afterNext.assertStatus(403)
  })

  test('réussi après toutes les leçons : niveau « terminé »', async ({ client, assert }) => {
    const { user, browser } = await enrolledStudent(client)
    await completeLessonsInDb(user.id, 'debutant')

    const response = await submit(browser, 'debutant', HTML_SOLUTION)
    assert.deepEqual(response.body().data.level, { validated: true, validationMethod: 'termine' })
  })

  test('refaire un exercice validé ne change pas validation_method', async ({ client, assert }) => {
    const { user, browser } = await enrolledStudent(client)
    await submit(browser, 'debutant', HTML_SOLUTION)

    // Les leçons sont faites ensuite, puis l'exercice refait pour s'entraîner
    await completeLessonsInDb(user.id, 'debutant')
    const again = await submit(browser, 'debutant', HTML_SOLUTION)
    again.assertStatus(200)
    assert.deepEqual(again.body().data.level, {
      validated: true,
      validationMethod: 'saute_par_test',
    })

    const levelRows = await UserProgress.query().where('user_id', user.id).whereNotNull('level_id')
    assert.lengthOf(levelRows, 1)
  })
})

test.group('Exercices | soumission : limites de requêtes', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedThreeLevels())

  test('par utilisateur : la 11e soumission de la minute → 429', async ({ client, assert }) => {
    const { browser } = await enrolledStudent(client)
    for (let i = 1; i <= 10; i++) {
      const response = await submit(browser, 'debutant', '<p>essai</p>')
      response.assertStatus(200)
    }
    const blocked = await submit(browser, 'debutant', '<p>essai</p>')
    blocked.assertStatus(429)
    blocked.assertBodyContains({ errors: [{ code: 'E_TOO_MANY_REQUESTS' }] })
    assert.isAbove(blocked.body().errors[0].retryAfter, 0)
  })

  test('par IP : la 101e soumission de la minute → 429, même pour un autre élève', async ({
    client,
  }) => {
    for (let student = 1; student <= 10; student++) {
      const { browser } = await enrolledStudent(client, `eleve${student}@yekola.dev`)
      for (let i = 1; i <= 10; i++) {
        const response = await submit(browser, 'debutant', '<p>essai</p>')
        response.assertStatus(200)
      }
    }
    const { browser } = await enrolledStudent(client, 'eleve11@yekola.dev')
    const blocked = await submit(browser, 'debutant', '<p>essai</p>')
    blocked.assertStatus(429)
  }).timeout(60000)
})
