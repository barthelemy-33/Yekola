import { I18n } from '@adonisjs/i18n'
import type { NextFn } from '@adonisjs/core/types/http'
import { type HttpContext, RequestValidator } from '@adonisjs/core/http'
import { localeFor } from '#services/i18n'

/**
 * Choisit la langue des messages de la requête (voir localeFor) et la
 * partage avec le contexte HTTP (`ctx.i18n`).
 * Placé après silent_auth : la langue du compte connecté est connue.
 */
export default class DetectUserLocaleMiddleware {
  /**
   * Messages de validation (request.validateUsing) dans la langue choisie.
   *
   * ⚠️ Le fournisseur d'@adonisjs/i18n remplace `meta.otherField` par sa
   * traduction, et `meta` est l'objet d'options de la règle (sameAs…),
   * partagé par toutes les requêtes. Sans copie, après un seul « mots de
   * passe différents », toutes les validations sameAs suivantes échouaient
   * (inscription comprise) jusqu'au redémarrage. On lui passe donc une copie.
   */
  static {
    RequestValidator.messagesProvider = (ctx) => {
      const provider = ctx.i18n.createMessagesProvider()
      return {
        getMessage(defaultMessage, rule, field, meta) {
          let copy = meta
          if (meta) {
            copy = { ...meta }
          }
          return provider.getMessage(defaultMessage, rule, field, copy)
        },
      }
    }
  }

  async handle(ctx: HttpContext, next: NextFn) {
    ctx.i18n = localeFor(ctx)
    ctx.containerResolver.bindValue(I18n, ctx.i18n)
    return next()
  }
}

/**
 * Notify TypeScript about i18n property
 */
declare module '@adonisjs/core/http' {
  export interface HttpContext {
    i18n: I18n
  }
}
