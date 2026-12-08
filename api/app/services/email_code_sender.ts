import mail from '@adonisjs/mail/services/main'
import type User from '#models/user'
import EmailCodeNotification from '#mails/email_code_notification'
import { issueCode, type CodePurpose } from '#services/email_codes'

/**
 * Crée un nouveau code et le met dans la file d'envoi (en mémoire) : la
 * réponse HTTP part sans attendre le serveur d'emails.
 */
export async function sendEmailCode(user: User, purpose: CodePurpose) {
  const code = await issueCode(user.id, purpose)
  await mail.sendLater(new EmailCodeNotification(user, purpose, code))
}
