import { test } from '@japa/runner'
import mail from '@adonisjs/mail/services/main'
import User from '#models/user'
import type EmailCodeNotification from '#mails/email_code_notification'
import { BrowserSession, SESSION_COOKIE } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login, PASSWORD } from '#tests/helpers/auth'
import { captureRequestLogs } from '#tests/helpers/logs'

test.group('Sécurité | journaux sans secrets', (group) => {
  isolateEachTest(group)

  test('erreur serveur pendant une réinitialisation : ni code, ni mot de passe, ni cookie', async ({
    client,
    assert,
  }) => {
    const { mails } = mail.fake()
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)
    await browser.post('/api/auth/password/forgot', { email: 'awa@yekola.dev' })
    const code = (mails.queued()[0] as EmailCodeNotification).code
    const newPassword = 'nouveau-secret-789'

    // Panne provoquée au milieu de la réinitialisation
    const findBy = User.findBy
    User.findBy = (() => {
      throw new Error('Panne simulée de la base')
    }) as typeof User.findBy
    let status = 0
    let output = ''
    try {
      output = await captureRequestLogs(async () => {
        const response = await browser.post('/api/auth/password/reset', {
          email: 'awa@yekola.dev',
          code,
          password: newPassword,
          passwordConfirmation: newPassword,
        })
        status = response.status()
      })
    } finally {
      User.findBy = findBy
    }

    assert.equal(status, 500)
    // La panne est bien journalisée…
    assert.include(output, 'Panne simulée de la base')
    // … sans aucun secret
    assert.notInclude(output, code)
    assert.notInclude(output, newPassword)
    assert.notInclude(output, PASSWORD)
    assert.notInclude(output, browser.csrfToken)
    assert.notInclude(output, browser.cookieValue(SESSION_COOKIE)!)
  })
})
