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
   */
  static {
    RequestValidator.messagesProvider = (ctx) => {
      return ctx.i18n.createMessagesProvider()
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
