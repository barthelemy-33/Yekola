import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login } from '#tests/helpers/auth'
import { enrollInDb, findLessonId } from '#tests/helpers/catalogue'
import { buildAnswers } from '#tests/helpers/quiz'
import { seedThreeLevels, validateLevelInDb } from '#tests/helpers/exercises'

type Client = ConstructorParameters<typeof BrowserSession>[0]

async function enrolledStudent(client: Client) {
  const user = await createUser()
  await enrollInDb(user, 'html')
  const browser = new BrowserSession(client)
  await login(browser)
  return { user, browser }
}

async function passQuiz(browser: BrowserSession, slug: string, wrongCount = 0) {
  const id = await findLessonId('html', slug)
  const { answers } = await buildAnswers(id, wrongCount)
  return browser.post(`/api/lessons/${id}/quiz`, { answers })
}

test.group('Progression | verrouillage des leçons (E_LOCKED)', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedThreeLevels())

  test('leçon 2 verrouillée en lecture et en correction tant que la 1 n’est pas réussie', async ({
    client,
  }) => {
    const { browser } = await enrolledStudent(client)
    const balises = await findLessonId('html', 'les-balises')

    const read = await browser.get(`/api/lessons/${balises}`)
    read.assertStatus(403)
    read.assertBodyContains({ errors: [{ code: 'E_LOCKED' }] })

    const submit = await passQuiz(browser, 'les-balises')
    submit.assertStatus(403)
    submit.assertBodyContains({ errors: [{ code: 'E_LOCKED' }] })
  })

  test('un QCM raté ne débloque rien, un QCM réussi débloque la suivante', async ({ client }) => {
    const { browser } = await enrolledStudent(client)
    const balises = await findLessonId('html', 'les-balises')

    // 2 erreurs sur 5 : 60 %, QCM raté
    await passQuiz(browser, 'introduction', 2)
    const stillLocked = await browser.get(`/api/lessons/${balises}`)
    stillLocked.assertStatus(403)

    await passQuiz(browser, 'introduction', 0)
    const open = await browser.get(`/api/lessons/${balises}`)
    open.assertStatus(200)
    const titres = await browser.get(`/api/lessons/${await findLessonId('html', 'les-titres')}`)
    titres.assertStatus(403)
  })

  test('niveau verrouillé : toutes ses leçons, même la première', async ({ client }) => {
    const { browser } = await enrolledStudent(client)
    const rappel = await browser.get(`/api/lessons/${await findLessonId('html', 'rappel')}`)
    rappel.assertStatus(403)
    rappel.assertBodyContains({ errors: [{ code: 'E_LOCKED' }] })
  })

  test('niveau sauté : toutes ses leçons ouvertes pour réviser', async ({ client }) => {
    const { user, browser } = await enrolledStudent(client)
    await validateLevelInDb(user.id, 'debutant', 'saute_par_test')

    const titres = await browser.get(`/api/lessons/${await findLessonId('html', 'les-titres')}`)
    titres.assertStatus(200)
  })

  test('ordre des contrôles : 404 et E_NOT_ENROLLED passent avant E_LOCKED', async ({ client }) => {
    await createUser('bob@yekola.dev')
    const stranger = new BrowserSession(client)
    await login(stranger, 'bob@yekola.dev')
    const balises = await findLessonId('html', 'les-balises')

    const notEnrolled = await stranger.get(`/api/lessons/${balises}`)
    notEnrolled.assertBodyContains({ errors: [{ code: 'E_NOT_ENROLLED' }] })

    const { browser } = await enrolledStudent(client)
    await db.from('lessons').where('id', balises).update({ is_published: false })
    const unpublished = await browser.get(`/api/lessons/${balises}`)
    unpublished.assertStatus(404)
  })

  test('chaîne de publication : la leçon suivante dépend de la leçon publiée précédente', async ({
    client,
  }) => {
    const { browser } = await enrolledStudent(client)
    // « les-balises » (2e) est dépubliée : « les-titres » suit directement l'introduction
    await db
      .from('lessons')
      .where('id', await findLessonId('html', 'les-balises'))
      .update({ is_published: false })

    await passQuiz(browser, 'introduction')
    const titres = await browser.get(`/api/lessons/${await findLessonId('html', 'les-titres')}`)
    titres.assertStatus(200)
  })

  test('une leçon déjà réussie reste accessible, même après l’ajout d’une leçon avant elle', async ({
    client,
  }) => {
    const { browser } = await enrolledStudent(client)
    await passQuiz(browser, 'introduction')
    await passQuiz(browser, 'les-balises')
    const balises = await findLessonId('html', 'les-balises')

    // Une nouvelle leçon (non réussie) apparaît juste avant « les-balises »
    const intro = await findLessonId('html', 'introduction')
    const introRow = await db.from('lessons').where('id', intro).firstOrFail()
    const levelId = introRow.level_id
    await db
      .from('lessons')
      .where('level_id', levelId)
      .where('position', '>=', 2)
      .increment('position', 10)
    await db.table('lessons').insert({
      level_id: levelId,
      slug: 'nouvelle',
      kind: 'lecon',
      title: 'Nouvelle',
      position: 2,
      quiz_pass_score: 80,
      is_published: true,
      created_at: new Date(),
    })

    const read = await browser.get(`/api/lessons/${balises}`)
    read.assertStatus(200)
  })
})
