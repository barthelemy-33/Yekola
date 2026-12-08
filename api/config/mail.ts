import env from '#start/env'
import { defineConfig, transports } from '@adonisjs/mail'

/**
 * Envoi des emails. Le transport se choisit par MAIL_MAILER :
 * - `smtp` en développement, vers Mailpit (localhost:1025) : rien ne sort de
 *   la machine, les emails s'affichent sur http://localhost:8025 ;
 * - `brevo` en production (service choisi au déploiement), avec BREVO_API_KEY.
 * Dans les tests, `mail.fake()` intercepte tout.
 *
 * ⚠️ Le contenu d'un email (qui contient des codes) n'est jamais journalisé.
 */
const mailConfig = defineConfig({
  default: env.get('MAIL_MAILER'),

  from: {
    address: env.get('MAIL_FROM_ADDRESS'),
    name: env.get('MAIL_FROM_NAME'),
  },

  mailers: {
    smtp: transports.smtp({
      host: env.get('SMTP_HOST', 'localhost'),
      port: env.get('SMTP_PORT', 1025),
    }),

    brevo: transports.brevo({
      key: env.get('BREVO_API_KEY')?.release() ?? '',
      baseUrl: 'https://api.brevo.com/v3',
    }),
  },
})

export default mailConfig

declare module '@adonisjs/mail/types' {
  export interface MailersList extends InferMailers<typeof mailConfig> {}
}
