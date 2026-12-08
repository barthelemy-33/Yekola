import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import Course from '#models/course'
import Lesson from '#models/lesson'
import UserProgress from '#models/user_progress'
import QuizOption from '#models/quiz_option'
import ContentSync from '#services/content/content_sync'
import ContentSyncCommand from '#commands/content_sync'
import { createUser, isolateEachTest } from '#tests/helpers/auth'
import { checkDeferredConstraints, sampleContent, syncSample } from '#tests/helpers/content'

const CONTENT_TABLES = [
  'courses',
  'levels',
  'lessons',
  'lesson_steps',
  'quiz_questions',
  'quiz_options',
  'level_exercises',
]

/**
 * Photo des identifiants de toutes les tables de contenu.
 */
async function snapshotIds() {
  const snapshot: Record<string, number[]> = {}
  for (const table of CONTENT_TABLES) {
    const rows = await db.from(table).select('id').orderBy('id')
    const ids: number[] = []
    for (const row of rows) {
      ids.push(row.id)
    }
    snapshot[table] = ids
  }
  return snapshot
}

async function findLesson(slug: string) {
  return Lesson.query().where('slug', slug).firstOrFail()
}

async function runCommand(args: string[]) {
  const ace = await app.container.make('ace')
  ace.ui.switchMode('raw')
  const command = await ace.create(ContentSyncCommand, args)
  await command.exec()
  return command
}

test.group('Contenu | synchronisation', (group) => {
  isolateEachTest(group)

  test('lancée deux fois : aucun doublon, aucun identifiant changé', async ({ assert }) => {
    const first = await syncSample()
    assert.isAbove(first.created, 0)
    const before = await snapshotIds()

    const second = await syncSample()

    assert.deepEqual(second, {
      created: 0,
      updated: 0,
      unpublished: 0,
      deleted: 0,
      unpublishedItems: [],
    })
    assert.deepEqual(await snapshotIds(), before)
  })

  test('modifier une leçon conserve la progression', async ({ assert }) => {
    await syncSample()
    const user = await createUser()
    const lesson = await findLesson('les-balises')
    await UserProgress.create({ userId: user.id, lessonId: lesson.id, bestScore: 100 })

    // Modifications : titre, nouvelle étape, bonne réponse déplacée,
    // nouvelle question, et leçons réordonnées
    const content = sampleContent()
    const lessons = content[0].levels[0].lessons
    const balises = lessons[1]
    balises.title = 'Les balises HTML'
    balises.steps.push({
      type: 'explication',
      content: 'Une balise peut contenir d’autres balises.',
    })
    for (const option of balises.quiz[0].options) {
      option.correct = false
    }
    balises.quiz[0].options[0].correct = true
    balises.quiz.push({
      question: 'Une balise se ferme avec…',
      options: [{ label: '/', correct: true }, { label: '\\' }],
    })
    lessons[1] = lessons[2]
    lessons[2] = balises

    const report = await ContentSync.run('fr', content)
    assert.isAbove(report.updated, 0)
    await checkDeferredConstraints()

    const updated = await findLesson('les-balises')
    assert.equal(updated.id, lesson.id, "l'identifiant de la leçon ne change pas")
    assert.equal(updated.title, 'Les balises HTML')
    assert.equal(updated.position, 3)

    const progress = await UserProgress.query().where('user_id', user.id)
    assert.lengthOf(progress, 1)
    assert.equal(progress[0].lessonId, lesson.id)
    assert.equal(progress[0].bestScore, 100)

    const correct = await QuizOption.query()
      .join('quiz_questions', 'quiz_questions.id', 'quiz_options.question_id')
      .where('quiz_questions.lesson_id', lesson.id)
      .where('quiz_questions.position', 1)
      .where('quiz_options.is_correct', true)
      .select('quiz_options.*')
    assert.lengthOf(correct, 1)
    assert.equal(correct[0].position, 1)
  })

  test('une leçon retirée des fichiers est dépubliée, pas supprimée', async ({ assert }) => {
    await syncSample()
    const user = await createUser()
    const removed = await findLesson('les-balises')
    await UserProgress.create({ userId: user.id, lessonId: removed.id })

    const content = sampleContent()
    content[0].levels[0].lessons.splice(1, 1)
    const report = await ContentSync.run('fr', content)
    assert.equal(report.unpublished, 1)
    await checkDeferredConstraints()

    const lesson = await findLesson('les-balises')
    assert.equal(lesson.id, removed.id)
    assert.isFalse(lesson.isPublished)
    assert.equal(lesson.position, 3, 'rangée après les leçons publiées')
    const titres = await findLesson('les-titres')
    assert.equal(titres.position, 2)
    assert.lengthOf(await UserProgress.query().where('lesson_id', removed.id), 1)

    // Remise dans les fichiers : republiée avec le même identifiant
    await syncSample()
    await checkDeferredConstraints()
    const back = await findLesson('les-balises')
    assert.equal(back.id, removed.id)
    assert.isTrue(back.isPublished)
    assert.equal(back.position, 2)
  })

  test("un cours retiré est dépublié, sans toucher à l'autre langue", async ({ assert }) => {
    await syncSample()
    await ContentSync.run('en', sampleContent())

    const content = sampleContent()
    content[0].slug = 'css'
    await ContentSync.run('fr', content)

    const htmlFr = await Course.query().where({ language: 'fr', slug: 'html' }).firstOrFail()
    const htmlEn = await Course.query().where({ language: 'en', slug: 'html' }).firstOrFail()
    const cssFr = await Course.query().where({ language: 'fr', slug: 'css' }).firstOrFail()
    assert.isFalse(htmlFr.isPublished)
    assert.isTrue(htmlEn.isPublished)
    assert.isTrue(cssFr.isPublished)
  })

  test('content:sync lit les fichiers de contenu, sans doublon au 2e lancement', async ({
    assert,
  }) => {
    const first = await runCommand(['--dir=tests/fixtures/content', '--language=fr'])
    first.assertSucceeded()

    const course = await Course.query()
      .where({ language: 'fr', slug: 'css' })
      .preload('levels', (levels) => levels.preload('lessons').preload('exercise'))
      .firstOrFail()
    assert.isTrue(course.isPublished)
    assert.equal(course.levels[0].difficulty, 'debutant')
    assert.lengthOf(course.levels[0].lessons, 1)
    assert.equal(course.levels[0].exercise.language, 'css')
    assert.equal(course.levels[0].exercise.previewHtml, '<h1>Mon titre</h1>')

    const before = await snapshotIds()
    const second = await runCommand(['--dir=tests/fixtures/content', '--language=fr'])
    second.assertSucceeded()
    second.assertLog(
      '[ green(success) ] fr : 0 créé(s), 0 modifié(s), 0 dépublié(s), 0 supprimé(s)'
    )
    assert.deepEqual(await snapshotIds(), before)
  })

  test('content:sync ignore une langue sans contenu au lieu de tout dépublier', async ({
    assert,
  }) => {
    await syncSample()

    // Le dossier de test a une liste de cours vide en français
    const command = await runCommand(['--dir=tests/fixtures/content_empty'])
    command.assertSucceeded()

    const html = await Course.query().where({ language: 'fr', slug: 'html' }).firstOrFail()
    assert.isTrue(html.isPublished)
  })

  test('content:sync avec un contenu invalide échoue et ne modifie rien', async ({ assert }) => {
    const command = await runCommand(['--dir=tests/fixtures/content_invalid', '--language=fr'])

    command.assertFailed()
    const courses = await db.from('courses').count('* as total')
    assert.equal(Number(courses[0].total), 0)
  })

  test('catégorie et type : valeurs par défaut puis valeurs des fichiers', async ({ assert }) => {
    await syncSample()
    const course = await Course.query().where({ slug: 'html', language: 'fr' }).firstOrFail()
    assert.equal(course.category, 'programmation')
    const exercise = await db.from('level_exercises').first()
    assert.equal(exercise.type, 'code')

    const content = sampleContent()
    content[0].category = 'bureautique'
    const report = await ContentSync.run('fr', content)
    assert.equal(report.updated, 1)
    await course.refresh()
    assert.equal(course.category, 'bureautique')
  })
})

/**
 * Lance content:sync en fixant le mode interactif (pas de vrai terminal en test).
 * `answer` : réponse donnée à la question de confirmation, si elle est posée.
 */
async function runInteractive(args: string[], interactive: boolean, answer?: boolean) {
  const ace = await app.container.make('ace')
  ace.ui.switchMode('raw')
  const command = await ace.create(ContentSyncCommand, args)
  command.interactive = interactive
  if (answer === true) {
    command.prompt.trap('fr : dépublier ces 1 élément(s) ?').accept()
  }
  if (answer === false) {
    command.prompt.trap('fr : dépublier ces 1 élément(s) ?').reject()
  }
  await command.exec()
  return command
}

function logsOf(command: ContentSyncCommand) {
  const messages: string[] = []
  for (const log of command.logger.getLogs()) {
    messages.push(log.message)
  }
  return messages.join('\n')
}

/**
 * Le contenu d'exemple publie le cours « html » ; le dossier de test ne
 * contient que « css » : le synchroniser dépublierait donc le cours html.
 */
const FIXTURES = ['--dir=tests/fixtures/content', '--language=fr']

async function htmlIsPublished() {
  const html = await Course.query().where({ language: 'fr', slug: 'html' }).firstOrFail()
  return html.isPublished
}

test.group('Contenu | content:sync, simulation et confirmation', (group) => {
  isolateEachTest(group)

  test('--dry-run : affiche les changements, n’écrit rien', async ({ assert }) => {
    await syncSample()
    const before = await snapshotIds()

    const command = await runInteractive([...FIXTURES, '--dry-run'], true)

    command.assertSucceeded()
    assert.deepEqual(await snapshotIds(), before)
    assert.isTrue(await htmlIsPublished())
    const logs = logsOf(command)
    assert.include(logs, 'Simulation : rien ne sera écrit en base')
    assert.include(logs, 'simulation, ')
    assert.include(logs, 'À dépublier : cours « HTML » (fr/html)')
  })

  test('dépublication sans terminal ni --force : refusée, rien n’est écrit', async ({ assert }) => {
    await syncSample()
    const before = await snapshotIds()

    const command = await runInteractive(FIXTURES, false)

    command.assertFailed()
    assert.deepEqual(await snapshotIds(), before)
    assert.isTrue(await htmlIsPublished())
    assert.include(logsOf(command), 'dépublication non confirmée')
  })

  test('confirmation refusée : rien n’est écrit ; acceptée : le cours est dépublié', async ({
    assert,
  }) => {
    await syncSample()
    const before = await snapshotIds()

    const refused = await runInteractive(FIXTURES, true, false)
    refused.assertFailed()
    assert.deepEqual(await snapshotIds(), before)
    assert.isTrue(await htmlIsPublished())

    const accepted = await runInteractive(FIXTURES, true, true)
    accepted.assertSucceeded()
    assert.isFalse(await htmlIsPublished())
  })

  test('--force : dépublie sans poser de question', async ({ assert }) => {
    await syncSample()

    // Sans réponse préparée, une question posée ferait échouer la commande
    const command = await runInteractive([...FIXTURES, '--force'], true)

    command.assertSucceeded()
    assert.isFalse(await htmlIsPublished())
  })

  test('avertissement avec le nombre d’élèves qui ont de la progression', async ({ assert }) => {
    await syncSample()
    const lesson = await db.from('lessons').select('id').first()
    for (const email of ['awa@yekola.dev', 'kevin@yekola.dev']) {
      const user = await createUser(email)
      await db.table('user_progress').insert({
        user_id: user.id,
        lesson_id: lesson.id,
        attempts: 1,
        created_at: new Date(),
      })
    }

    const command = await runInteractive([...FIXTURES, '--dry-run'], true)

    assert.include(logsOf(command), '2 élève(s) ont déjà de la progression sur ce cours')
  })

  test('leçon retirée : listée avec son chemin', async ({ assert }) => {
    await syncSample()
    const content = sampleContent()
    content[0].levels[0].lessons.pop()

    const report = await ContentSync.run('fr', content, { dryRun: true })

    assert.lengthOf(report.unpublishedItems, 1)
    assert.equal(report.unpublishedItems[0].kind, 'leçon')
    assert.equal(report.unpublishedItems[0].path, 'fr/html/debutant/les-titres')
    assert.equal(report.unpublishedItems[0].learners, 0)
    const lesson = await Lesson.query().where('slug', 'les-titres').firstOrFail()
    assert.isTrue(lesson.isPublished)
  })

  test('rien à dépublier : aucune question posée', async () => {
    // Sans réponse préparée, une question posée ferait échouer la commande
    const command = await runInteractive(FIXTURES, true)
    command.assertSucceeded()
  })
})
