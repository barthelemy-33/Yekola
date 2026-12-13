import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { clock } from '#services/clock'
import { BrowserSession } from '#tests/helpers/browser_session'
import { isolateEachTest, login } from '#tests/helpers/auth'
import { verifiedUser } from '#tests/helpers/account'
import { enrollInDb } from '#tests/helpers/catalogue'
import {
  HTML_SOLUTION,
  completeLessonsInDb,
  exerciseIdOf,
  seedThreeLevels,
} from '#tests/helpers/exercises'

type Client = ConstructorParameters<typeof BrowserSession>[0]

const realNow = clock.now

/** Place l'horloge du serveur (XP, série) à un instant donné. */
function setClock(iso: string) {
  const at = new Date(iso)
  clock.now = () => at
}

async function student(client: Client) {
  const user = await verifiedUser()
  await enrollInDb(user, 'html')
  const browser = new BrowserSession(client)
  await login(browser)
  return { user, browser }
}

async function submitHtml(browser: BrowserSession, code: string) {
  const id = await exerciseIdOf('debutant')
  const response = await browser.post(`/api/exercises/${id}/submit`, { code })
  response.assertStatus(200)
  return response.body().data
}

async function xpEventsOf(userId: number) {
  return db
    .from('xp_events')
    .where('user_id', userId)
    .orderBy('id')
    .select(
      'source',
      'lesson_id',
      'level_exercise_id',
      'amount',
      db.raw('earned_on::text as earned_on')
    )
}

async function xpTotalOf(userId: number) {
  const row = await db.from('users').where('id', userId).select('xp_total').first()
  return row.xp_total
}

async function activeDaysOf(userId: number) {
  const rows = await db
    .from('activity_days')
    .where('user_id', userId)
    .orderBy('day')
    .select(db.raw('day::text as day'))
  const days: string[] = []
  for (const row of rows) {
    days.push(row.day)
  }
  return days
}

/** Insertion dans un point de sauvegarde : un refus n'annule pas tout le test. */
function insertXpRow(row: Record<string, unknown>) {
  return db.transaction((trx) => trx.table('xp_events').insert(row))
}

test.group('XP | exercices de fin de niveau', (group) => {
  isolateEachTest(group)
  group.each.setup(() => seedThreeLevels())
  group.each.teardown(() => {
    clock.now = realNow
  })

  test('raté : ni XP, ni jour actif, rewards null', async ({ client, assert }) => {
    const { user, browser } = await student(client)

    const failed = await submitHtml(browser, '<h1>Bonjour Yekola</h1>')
    assert.isFalse(failed.passed)
    assert.isNull(failed.rewards)
    assert.lengthOf(await xpEventsOf(user.id), 0)
    assert.equal(await xpTotalOf(user.id), 0)
    assert.deepEqual(await activeDaysOf(user.id), [])
  })

  test('1re réussite qui saute le niveau par test : 30 XP en tout, la série démarre', async ({
    client,
    assert,
  }) => {
    setClock('2026-12-10T09:00:00Z')
    const { user, browser } = await student(client)
    const exerciseId = await exerciseIdOf('debutant')

    const pass = await submitHtml(browser, HTML_SOLUTION)
    assert.equal(pass.level.validationMethod, 'saute_par_test')
    assert.deepEqual(pass.rewards, {
      xpGained: 30,
      xpTotal: 30,
      streak: { count: 1, best: 1, goal: null, extended: true, goalReached: false },
    })
    assert.deepEqual(await xpEventsOf(user.id), [
      {
        source: 'exercise',
        lesson_id: null,
        level_exercise_id: exerciseId,
        amount: 30,
        earned_on: '2026-12-10',
      },
    ])
    assert.equal(await xpTotalOf(user.id), 30)
    assert.deepEqual(await activeDaysOf(user.id), ['2026-12-10'])

    const me = await browser.get('/api/auth/me')
    assert.equal(me.body().data.xp, 30)
    assert.deepEqual(me.body().data.streak, { count: 1, best: 1, goal: null, doneToday: true })
  })

  test('1re réussite après toutes les leçons (niveau terminé) : 20 XP', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await student(client)
    await completeLessonsInDb(user.id, 'debutant')

    const pass = await submitHtml(browser, HTML_SOLUTION)
    assert.equal(pass.level.validationMethod, 'termine')
    assert.equal(pass.rewards.xpGained, 20)
    assert.equal(pass.rewards.xpTotal, 20)
    assert.equal(await xpTotalOf(user.id), 20)
  })

  test('refait et réussi : 2 XP une fois par jour, et le jour compte pour la série', async ({
    client,
    assert,
  }) => {
    setClock('2026-12-10T09:00:00Z')
    const { user, browser } = await student(client)
    await submitHtml(browser, HTML_SOLUTION)

    const sameDay = await submitHtml(browser, HTML_SOLUTION)
    assert.equal(sameDay.rewards.xpGained, 2)
    assert.equal(sameDay.rewards.xpTotal, 32)
    assert.isFalse(sameDay.rewards.streak.extended)
    // Plus tard le même jour (Kinshasa) : rien de plus
    setClock('2026-12-10T21:00:00Z')
    const sameDayAgain = await submitHtml(browser, HTML_SOLUTION)
    assert.equal(sameDayAgain.rewards.xpGained, 0)
    assert.equal(sameDayAgain.rewards.xpTotal, 32)

    // Raté entre deux : rien, et la réussite d'avant reste comptée
    const failed = await submitHtml(browser, '<p>oups</p>')
    assert.isNull(failed.rewards)

    setClock('2026-12-11T09:00:00Z')
    const nextDay = await submitHtml(browser, HTML_SOLUTION)
    assert.equal(nextDay.rewards.xpGained, 2)
    assert.equal(nextDay.rewards.xpTotal, 34)
    assert.deepEqual(nextDay.rewards.streak, {
      count: 2,
      best: 2,
      goal: null,
      extended: true,
      goalReached: false,
    })

    const sources = []
    for (const event of await xpEventsOf(user.id)) {
      sources.push(`${event.source}:${event.amount}:${event.earned_on}`)
    }
    assert.deepEqual(sources, [
      'exercise:30:2026-12-10',
      'exercise_redo:2:2026-12-10',
      'exercise_redo:2:2026-12-11',
    ])
    assert.equal(await xpTotalOf(user.id), 34)
    assert.deepEqual(await activeDaysOf(user.id), ['2026-12-10', '2026-12-11'])
  })

  test('deux réussites en même temps : une seule 1re réussite, XP justes', async ({
    client,
    assert,
  }) => {
    const { user, browser } = await student(client)
    const id = await exerciseIdOf('debutant')

    const responses = await Promise.all([
      browser.post(`/api/exercises/${id}/submit`, { code: HTML_SOLUTION }),
      browser.post(`/api/exercises/${id}/submit`, { code: HTML_SOLUTION }),
    ])
    for (const response of responses) {
      response.assertStatus(200)
    }

    const events = await xpEventsOf(user.id)
    const firsts = []
    for (const event of events) {
      if (event.source === 'exercise') {
        firsts.push(event)
      }
    }
    assert.lengthOf(firsts, 1)
    assert.equal(firsts[0].amount, 30)
    assert.equal(await xpTotalOf(user.id), 32)
    assert.lengthOf(await activeDaysOf(user.id), 1)
  })

  test('en base : une ligne vise une leçon OU un exercice, jamais les deux', async ({ assert }) => {
    const user = await verifiedUser()
    const exerciseId = await exerciseIdOf('debutant')
    const lesson = await db.from('lessons').select('id').first()
    const base = { user_id: user.id, amount: 2, earned_on: '2026-12-10', created_at: new Date() }

    const rejected = [
      { ...base, source: 'exercise', lesson_id: lesson.id },
      { ...base, source: 'exercise', lesson_id: lesson.id, level_exercise_id: exerciseId },
      { ...base, source: 'revision', level_exercise_id: exerciseId },
      { ...base, source: 'bonus', level_exercise_id: exerciseId },
    ]
    for (const row of rejected) {
      await assert.rejects(() => insertXpRow(row))
    }
    await insertXpRow({ ...base, source: 'exercise_redo', level_exercise_id: exerciseId })
    await assert.rejects(() =>
      insertXpRow({ ...base, source: 'exercise_redo', level_exercise_id: exerciseId })
    )
  })
})
