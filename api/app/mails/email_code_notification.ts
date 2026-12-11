import { BaseMail } from '@adonisjs/mail'
import i18nManager from '@adonisjs/i18n/services/main'
import type User from '#models/user'
import { CODE_TTL_MINUTES, type CodePurpose } from '#services/email_codes'

/**
 * Email qui contient un code à 6 chiffres, dans la langue du compte.
 * Texte seul : léger, lisible partout, rien à charger.
 *
 * ⚠️ Le code n'est jamais journalisé : il n'existe en clair que dans cet
 * email (et en mémoire le temps de l'envoi).
 */
export default class EmailCodeNotification extends BaseMail {
  constructor(
    private user: User,
    public purpose: CodePurpose,
    public code: string
  ) {
    super()
  }

  prepare() {
    const i18n = i18nManager.locale(i18nManager.getSupportedLocaleFor(this.user.locale) ?? 'fr')
    const data = {
      name: this.user.fullName ?? '',
      code: this.code,
      minutes: CODE_TTL_MINUTES,
    }

    this.message
      .to(this.user.accountEmail)
      .subject(i18n.t(`emails.${this.purpose}.subject`, data))
      .text(i18n.t(`emails.${this.purpose}.text`, data))
  }
}
