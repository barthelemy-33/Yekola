import { BaseMail } from '@adonisjs/mail'
import i18nManager from '@adonisjs/i18n/services/main'

export type AccountNoticeKind = 'email_changed' | 'password_changed' | 'account_deleted'

/**
 * Email de prévention, sans lien ni code : « ton email a changé », « ton mot
 * de passe a changé », « ton compte a été supprimé ». C'est souvent la seule
 * alerte qu'a la victime si quelqu'un d'autre utilise son compte.
 *
 * Reçoit l'adresse et la langue (pas le compte) : il part aussi vers
 * l'ancienne adresse, ou après la suppression du compte.
 */
export default class AccountNotice extends BaseMail {
  constructor(
    public to: string,
    private locale: string,
    private name: string,
    public kind: AccountNoticeKind,
    private data: Record<string, string> = {}
  ) {
    super()
  }

  prepare() {
    const i18n = i18nManager.locale(i18nManager.getSupportedLocaleFor(this.locale) ?? 'fr')
    const values = { name: this.name, ...this.data }

    this.message
      .to(this.to)
      .subject(i18n.t(`emails.${this.kind}.subject`, values))
      .text(i18n.t(`emails.${this.kind}.text`, values))
  }
}
