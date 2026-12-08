import type { HttpContext } from '@adonisjs/core/http'
import type { I18n } from '@adonisjs/i18n'
import i18nManager from '@adonisjs/i18n/services/main'

/**
 * Langue des messages d'une requête :
 * 1. la langue du compte, si l'utilisateur est connecté ;
 * 2. sinon, la langue du navigateur (en-tête Accept-Language) ;
 * 3. sinon, le français.
 */
export function localeFor(ctx: HttpContext): I18n {
  const user = ctx.auth?.user
  if (user && i18nManager.supportedLocales().includes(user.locale)) {
    return i18nManager.locale(user.locale)
  }
  const fromHeader = i18nManager.getSupportedLocaleFor(ctx.request.languages())
  if (fromHeader) {
    return i18nManager.locale(fromHeader)
  }
  return i18nManager.locale(i18nManager.defaultLocale)
}

/**
 * Traductions de la requête. Certaines erreurs (CSRF…) arrivent avant le
 * middleware de langue : on choisit alors la langue ici.
 */
export function i18nFor(ctx: HttpContext): I18n {
  const existing = (ctx as Partial<HttpContext>).i18n
  if (existing) {
    return existing
  }
  return localeFor(ctx)
}

/**
 * Corps d'une réponse d'erreur : le `code` est stable (le front s'en sert),
 * seul le `message` est traduit (clé de resources/lang/<langue>/errors.json).
 */
export function apiError(
  i18n: I18n,
  code: string,
  key: string,
  data: Record<string, unknown> = {}
) {
  return { errors: [{ message: i18n.t(`errors.${key}`, data), code }] }
}
