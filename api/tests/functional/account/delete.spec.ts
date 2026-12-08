import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import mail from '@adonisjs/mail/services/main'
import User from '#models/user'
import { BrowserSession, SESSION_COOKIE } from '#tests/helpers/browser_session'
import { createAdmin, isolateEachTest, PASSWORD, signupPayload } from '#tests/helpers/auth'
import { findLessonId, seedCatalogue } from '#tests/helpers/catalogue'
import { buildAnswers, seedQuizCourse } from '#tests/helpers/quiz'
import {
  type FakeMails,
  lastCode,
  login,
  loginRemembered,
  notices,
  verifiedUser,
} from '#tests/helpers/account'
import { googleRoundTrip, restoreGoogle } from '#tests/helpers/google'

/**
 * Lignes encore liées au compte, table par table.
 */
async function rowsOf(userId: number) {
  const counts: Record<string, number> = {}
  const tables: [string, string][] = [
    ['users', 'id'],
    ['enrollments', 'user_id'],
    ['user_progress', 'user_id'],
    ['email_codes', 'user_id'],
    ['user_identities', 'user_id'],
    ['remember_me_tokens', 'tokenable_id'],
  ]
  for (const [table, column] of tables) {
    const rows = await db.from(table).where(column, userId)
    counts[table] = rows.length
  }
  return counts
}

test.group('Compte | suppression', (group) => {
  isolateEachTest(group)
  let mails: FakeMails
  group.each.setup(() => {
    mails = mail.fake().mails
  })
  group.each.teardown(() => restoreGoogle())

  test('supprime le compte et toutes ses données', async ({ client, assert }) => {
    await seedQuizCourse()
    const lessonId = await findLessonId('html', 'introduction')
    const user = await verifiedUser()
    const browser = new BrowserSession(client)
    await loginRemembered(browser)
    await browser.post('/api/courses/html/enroll')
    const { answers } = await buildAnswers(lessonId)
    const quiz = await browser.post(`/api/lessons/${lessonId}/quiz`, { answers })
    quiz.assertStatus(200)
    await browser.post('/api/auth/password/forgot', { email: 'awa@yekola.dev' })
    const before = await rowsOf(user.id)
    assert.equal(before.enrollments, 1)
    assert.isAbove(before.user_progress, 0)
    assert.equal(before.email_codes, 1)
    assert.equal(before.remember_me_tokens, 1)
    const statsBefore = await db.from('quiz_question_stats')

    const response = await browser.delete('/api/account', { password: PASSWORD })

    response.assertStatus(200)
    assert.deepEqual(await rowsOf(user.id), {
      users: 0,
      enrollments: 0,
      user_progress: 0,
      email_codes: 0,
      user_identities: 0,
      remember_me_tokens: 0,
    })
    // Les compteurs anonymes des QCM restent
    assert.deepEqual(await db.from('quiz_question_stats'), statsBefore)
    // Plus de session sur cet appareil
    const me = await browser.get('/api/auth/me')
    me.assertStatus(401)
  })

  test('les autres appareils deviennent des visiteurs', async ({ client }) => {
    await verifiedUser()
    const phone = new BrowserSession(client)
    await loginRemembered(phone)
    const computer = new BrowserSession(client)
    await login(computer)

    await computer.delete('/api/account', { password: PASSWORD })

    const phoneMe = await phone.get('/api/auth/me')
    phoneMe.assertStatus(401)
    phone.forgetCookie(SESSION_COOKIE)
    const phoneRemember = await phone.get('/api/auth/me')
    phoneRemember.assertStatus(401)
    // Le catalogue reste accessible en visiteur
    const catalogue = await phone.get('/api/courses')
    catalogue.assertStatus(200)
  })

  test('email de confirmation, et l’email redevient libre', async ({ client, assert }) => {
    await seedCatalogue()
    await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)

    await browser.delete('/api/account', { password: PASSWORD })

    const sent = notices(mails, 'account_deleted')
    assert.lengthOf(sent, 1)
    sent[0].message.assertTo('awa@yekola.dev')
    sent[0].message.assertSubject('Ton compte Yekola a été supprimé')
    await browser.fetchCsrfToken()
    const signup = await browser.post('/api/auth/signup', signupPayload())
    signup.assertStatus(201)
  })

  test('mot de passe faux ou absent : refusé, rien n’est supprimé', async ({ client, assert }) => {
    const user = await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const wrong = await browser.delete('/api/account', { password: 'mauvais12345' })
    const missing = await browser.delete('/api/account')

    wrong.assertStatus(422)
    assert.equal(wrong.body().errors[0].code, 'E_WRONG_PASSWORD')
    missing.assertStatus(422)
    assert.exists(await User.find(user.id))
    mails.assertNoneQueued()
  })

  test('compte admin : 403 E_ADMIN_ACCOUNT', async ({ client, assert }) => {
    const admin = await createAdmin()
    const browser = new BrowserSession(client)
    await login(browser, 'admin@yekola.dev')

    const response = await browser.delete('/api/account', { password: PASSWORD })

    response.assertStatus(403)
    assert.equal(response.body().errors[0].code, 'E_ADMIN_ACCOUNT')
    assert.exists(await User.find(admin.id))
  })

  test('compte Google : confirmation par code', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await googleRoundTrip(browser, { id: 'google-awa', email: 'awa@yekola.dev' })
    await browser.fetchCsrfToken()
    const user = await User.findByOrFail('email', 'awa@yekola.dev')

    const withoutCode = await browser.delete('/api/account')
    await browser.post('/api/account/confirmation-code', { action: 'change_email' })
    const wrongPurpose = await browser.delete('/api/account', {
      code: lastCode(mails, 'change_email'),
    })
    await browser.post('/api/account/confirmation-code', { action: 'delete_account' })
    const right = await browser.delete('/api/account', { code: lastCode(mails, 'delete_account') })

    withoutCode.assertStatus(422)
    wrongPurpose.assertStatus(422)
    right.assertStatus(200)
    assert.deepEqual(await rowsOf(user.id), {
      users: 0,
      enrollments: 0,
      user_progress: 0,
      email_codes: 0,
      user_identities: 0,
      remember_me_tokens: 0,
    })
  })

  test('sans token CSRF : 403', async ({ client }) => {
    await verifiedUser()
    const browser = new BrowserSession(client)
    await login(browser)
    browser.csrfToken = ''

    const response = await browser.delete('/api/account', { password: PASSWORD })

    response.assertStatus(403)
  })
})
