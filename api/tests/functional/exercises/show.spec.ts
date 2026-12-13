import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login } from '#tests/helpers/auth'
import { verifiedUser } from '#tests/helpers/account'
import { SECRET_KEYS, enrollInDb, setLocale } from '#tests/helpers/catalogue'
import { exerciseIdOf, seedThreeLevels, validateLevelInDb } from '#tests/helpers/exercises'

type Client = ConstructorParameters<typeof BrowserSession>[0]

async function enrolledStudent(client: Client) {
  const user = await verifiedUser()
  await enrollInDb(user, 'html')
  const browser = new BrowserSession(client)
  await login(browser)
  return { user, browser }
}

test.group('Exercices | GET /api/exercises/:id', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedThreeLevels())

  test('visiteur → 401', async ({ client }) => {
    const id = await exerciseIdOf('debutant')
    const browser = new BrowserSession(client)
    const response = await browser.get(`/api/exercises/${id}`)
    response.assertStatus(401)
  })

  test('connecté mais pas inscrit → 403 E_NOT_ENROLLED', async ({ client }) => {
    await verifiedUser()
    const id = await exerciseIdOf('debutant')
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.get(`/api/exercises/${id}`)
    response.assertStatus(403)
    response.assertBodyContains({ errors: [{ code: 'E_NOT_ENROLLED' }] })
  })

  test('email pas vérifié → 403 E_EMAIL_NOT_VERIFIED (voir et soumettre)', async ({
    client,
    assert,
  }) => {
    const user = await createUser()
    await enrollInDb(user, 'html')
    const id = await exerciseIdOf('debutant')
    const browser = new BrowserSession(client)
    await login(browser)

    const show = await browser.get(`/api/exercises/${id}`)
    show.assertStatus(403)
    show.assertBodyContains({ errors: [{ code: 'E_EMAIL_NOT_VERIFIED' }] })

    const submit = await browser.post(`/api/exercises/${id}/submit`, { code: '<h1>x</h1>' })
    submit.assertStatus(403)
    submit.assertBodyContains({ errors: [{ code: 'E_EMAIL_NOT_VERIFIED' }] })

    const attempts = await db.from('user_progress').where('user_id', user.id).count('* as total')
    assert.equal(Number(attempts[0].total), 0)
  })

  test('premier niveau : ouvert sans aucune leçon faite (saut par test possible)', async ({
    client,
    assert,
  }) => {
    const { browser } = await enrolledStudent(client)
    const id = await exerciseIdOf('debutant')

    const response = await browser.get(`/api/exercises/${id}`)
    response.assertStatus(200)
    const exercise = response.body().data
    assert.equal(exercise.title, 'Ta première page')
    assert.equal(exercise.language, 'html')
    assert.equal(exercise.passScore, 70)
    assert.deepEqual(exercise.checklist, [
      { label: 'Un titre <h1> contient « Bonjour Yekola »' },
      { label: 'Un paragraphe <p> existe' },
    ])
    assert.deepEqual(exercise.level, {
      difficulty: 'debutant',
      title: 'Débutant',
      validated: false,
      validationMethod: null,
    })
    assert.isNull(exercise.progress)
  })

  test('niveaux suivants verrouillés tant que le précédent n’est pas validé (E_LOCKED)', async ({
    client,
  }) => {
    const { user, browser } = await enrolledStudent(client)
    const intermediaire = await exerciseIdOf('intermediaire')
    const difficile = await exerciseIdOf('difficile')

    const locked = await browser.get(`/api/exercises/${intermediaire}`)
    locked.assertStatus(403)
    locked.assertBodyContains({ errors: [{ code: 'E_LOCKED' }] })
    const lockedToo = await browser.get(`/api/exercises/${difficile}`)
    lockedToo.assertStatus(403)

    // Débutant validé : l'intermédiaire s'ouvre, le difficile reste verrouillé
    await validateLevelInDb(user.id, 'debutant', 'saute_par_test')
    const open = await browser.get(`/api/exercises/${intermediaire}`)
    open.assertStatus(200)
    const stillLocked = await browser.get(`/api/exercises/${difficile}`)
    stillLocked.assertStatus(403)
    stillLocked.assertBodyContains({ errors: [{ code: 'E_LOCKED' }] })

    // Niveau déjà validé : toujours accessible (entraînement)
    const validated = await browser.get(`/api/exercises/${await exerciseIdOf('debutant')}`)
    validated.assertStatus(200)
    validated.assertBodyContains({
      data: { level: { validated: true, validationMethod: 'saute_par_test' } },
    })
  })

  test('aucun paramètre de vérification ni solution envoyé', async ({ client, assert }) => {
    const { user, browser } = await enrolledStudent(client)
    await validateLevelInDb(user.id, 'debutant')
    await validateLevelInDb(user.id, 'intermediaire')

    for (const difficulty of ['debutant', 'intermediaire', 'difficile'] as const) {
      const response = await browser.get(`/api/exercises/${await exerciseIdOf(difficulty)}`)
      response.assertStatus(200)
      const raw = JSON.stringify(response.body())
      for (const forbidden of [
        ...SECRET_KEYS,
        'kind',
        'selector',
        'expected',
        'hint',
        'args',
        'values',
        'property',
        'color: red',
        'return a + b',
      ]) {
        assert.notInclude(raw, forbidden, `${difficulty} : « ${forbidden} »`)
      }
    }
  })

  test('exercice CSS : HTML d’aperçu fourni', async ({ client, assert }) => {
    const { user, browser } = await enrolledStudent(client)
    await validateLevelInDb(user.id, 'debutant')
    await validateLevelInDb(user.id, 'intermediaire')

    const response = await browser.get(`/api/exercises/${await exerciseIdOf('difficile')}`)
    assert.equal(response.body().data.previewHtml, '<h1>Mon titre</h1>')
  })

  test('niveau ou cours non publié, autre langue, id inconnu → 404', async ({ client }) => {
    const { user, browser } = await enrolledStudent(client)
    const id = await exerciseIdOf('debutant')

    await db.from('levels').where('difficulty', 'debutant').update({ is_published: false })
    const unpublishedLevel = await browser.get(`/api/exercises/${id}`)
    unpublishedLevel.assertStatus(404)
    await db.from('levels').where('difficulty', 'debutant').update({ is_published: true })

    await setLocale(user, 'en')
    const otherLanguage = await browser.get(`/api/exercises/${id}`)
    otherLanguage.assertStatus(404)
    await setLocale(user, 'fr')

    const unknown = await browser.get('/api/exercises/999999')
    unknown.assertStatus(404)
  })
})
