import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import Course from '#models/course'
import QuizQuestion from '#models/quiz_question'
import ContentSeeder from '#database/seeders/content_seeder'
import ContentSync from '#services/content/content_sync'
import { ContentValidationError } from '#services/content/validate_content'
import { isolateEachTest } from '#tests/helpers/auth'
import { sampleContent } from '#tests/helpers/content'

async function count(table: string) {
  const rows = await db.from(table).count('* as total')
  return Number(rows[0].total)
}

test.group('Contenu | seeder', (group) => {
  isolateEachTest(group)

  test('crée le contenu publié en français, une bonne réponse par question', async ({ assert }) => {
    await new ContentSeeder(db.connection()).run()

    const course = await Course.query()
      .where('slug', 'html')
      .preload('levels', (levels) => levels.preload('lessons').preload('exercise'))
      .firstOrFail()
    assert.equal(course.language, 'fr')
    assert.isTrue(course.isPublished)
    assert.isTrue(course.levels[0].isPublished)
    assert.lengthOf(course.levels[0].lessons, 3)
    assert.exists(course.levels[0].exercise)

    const questions = await QuizQuestion.query().preload('options')
    assert.isAbove(questions.length, 0)
    for (const question of questions) {
      let correct = 0
      for (const option of question.options) {
        if (option.isCorrect) {
          correct++
        }
      }
      assert.equal(correct, 1, `question « ${question.question} »`)
    }
  })

  test("contenu invalide : rien n'entre en base", async ({ assert }) => {
    const content = sampleContent()
    for (const option of content[0].levels[0].lessons[0].quiz[0].options) {
      option.correct = false
    }

    await assert.rejects(() => ContentSync.run('fr', content), ContentValidationError)
    assert.equal(await count('courses'), 0)
    assert.equal(await count('quiz_options'), 0)
  })

  test('solution qui ne passe pas ses vérifications : refusée, rien en base', async ({
    assert,
  }) => {
    const content = sampleContent()
    content[0].levels[0].exercise.solution = '<h1>Bonjour Yekola</h1>'

    let error: unknown = null
    try {
      await ContentSync.run('fr', content)
    } catch (caught) {
      error = caught
    }
    assert.instanceOf(error, ContentValidationError)
    assert.deepEqual((error as ContentValidationError).errors, [
      'fr/html/debutant/exercice : la solution ne passe pas la vérification « Un paragraphe <p> existe »',
    ])
    assert.equal(await count('courses'), 0)
  })

  test('solution JS fausse ou en erreur : refusée', async ({ assert }) => {
    const content = sampleContent()
    const exercise = content[0].levels[0].exercise
    exercise.language = 'js'
    exercise.checks = [
      {
        label: 'add(2, 3) renvoie 5',
        kind: 'js_function_returns',
        function: 'add',
        args: [2, 3],
        expected: 5,
      },
    ]

    exercise.solution = 'function add(a, b) { return a - b }'
    await assert.rejects(() => ContentSync.run('fr', content), /« add\(2, 3\) renvoie 5 »/)

    exercise.solution = 'function add(a, b) {'
    await assert.rejects(() => ContentSync.run('fr', content), /la solution provoque une erreur/)

    exercise.solution = 'function add(a, b) { return a + b }'
    const report = await ContentSync.run('fr', content)
    assert.isAbove(report.created, 0)
  })
  test("code de départ qui réussit déjà l'exercice : refusé, rien en base", async ({ assert }) => {
    const content = sampleContent()
    const exercise = content[0].levels[0].exercise
    exercise.starterCode = exercise.solution

    let error: unknown = null
    try {
      await ContentSync.run('fr', content)
    } catch (caught) {
      error = caught
    }
    assert.instanceOf(error, ContentValidationError)
    assert.deepEqual((error as ContentValidationError).errors, [
      "fr/html/debutant/exercice : le code de départ réussit déjà l'exercice (100 %, seuil 70 %)",
    ])
    assert.equal(await count('courses'), 0)
  })

  test('code de départ : refusé dès le seuil atteint, accepté juste en dessous', async ({
    assert,
  }) => {
    const content = sampleContent()
    const exercise = content[0].levels[0].exercise
    exercise.passScore = 50
    exercise.checks = [
      { label: 'Un titre <h1> existe', kind: 'html_element_exists', selector: 'h1' },
      { label: 'Un paragraphe <p> existe', kind: 'html_element_exists', selector: 'p' },
      { label: 'Une liste <ul> existe', kind: 'html_element_exists', selector: 'ul' },
      { label: 'Un lien <a> existe', kind: 'html_element_exists', selector: 'a' },
    ]
    exercise.solution = '<h1>A</h1><p>B</p><ul><li>C</li></ul><a href="#">D</a>'

    // 2 vérifications sur 4 = 50 % : atteint le seuil, refusé
    exercise.starterCode = '<h1>A</h1><p>B</p>'
    await assert.rejects(() => ContentSync.run('fr', content), /le code de départ réussit déjà/)

    // 1 sur 4 = 25 % : accepté
    exercise.starterCode = '<h1>A</h1>'
    const report = await ContentSync.run('fr', content)
    assert.isAbove(report.created, 0)
  })

  test('code de départ absent ou JS en erreur : accepté (score nul)', async ({ assert }) => {
    const content = sampleContent()
    const exercise = content[0].levels[0].exercise
    exercise.language = 'js'
    exercise.checks = [
      {
        label: 'add(2, 3) renvoie 5',
        kind: 'js_function_returns',
        function: 'add',
        args: [2, 3],
        expected: 5,
      },
    ]
    exercise.solution = 'function add(a, b) { return a + b }'
    exercise.starterCode = 'function add(a, b) {'
    const first = await ContentSync.run('fr', content)
    assert.isAbove(first.created, 0)

    delete exercise.starterCode
    const second = await ContentSync.run('fr', content)
    assert.equal(second.created, 0)
  })
})
