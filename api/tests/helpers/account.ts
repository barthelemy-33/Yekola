import type mail from '@adonisjs/mail/services/main'
import { DateTime } from 'luxon'
import type AccountNotice from '#mails/account_notice'
import { type AccountNoticeKind } from '#mails/account_notice'
import type EmailCodeNotification from '#mails/email_code_notification'
import type { CodePurpose } from '#services/email_codes'
import type { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, login, PASSWORD } from '#tests/helpers/auth'

export type FakeMails = ReturnType<typeof mail.fake>['mails']

export const NEW_PASSWORD = 'nouveaumotdepasse456'

/**
 * Le code du dernier email en file pour cet usage.
 */
export function lastCode(mails: FakeMails, purpose: CodePurpose) {
  const queued = mails.queued((email) => (email as EmailCodeNotification).purpose === purpose)
  const last = queued[queued.length - 1] as EmailCodeNotification | undefined
  if (!last) {
    throw new Error(`Aucun code « ${purpose} » en file`)
  }
  return last.code
}

/**
 * Emails de prévention en file, pour ce type.
 */
export function notices(mails: FakeMails, kind: AccountNoticeKind) {
  return mails.queued((email) => (email as AccountNotice).kind === kind) as AccountNotice[]
}

export async function verifiedUser(email = 'awa@yekola.dev') {
  const user = await createUser(email)
  user.emailVerifiedAt = DateTime.now()
  await user.save()
  await user.refresh()
  return user
}

/**
 * Connexion avec « se souvenir de moi ».
 */
export async function loginRemembered(browser: BrowserSession, email = 'awa@yekola.dev') {
  await browser.fetchCsrfToken()
  const response = await browser.post('/api/auth/login', {
    email,
    password: PASSWORD,
    rememberMe: true,
  })
  response.assertStatus(200)
}

export { login }
