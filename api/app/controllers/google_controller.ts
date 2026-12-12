import type { HttpContext } from '@adonisjs/core/http'
import i18nManager from '@adonisjs/i18n/services/main'
import env from '#start/env'
import UserTransformer from '#transformers/user_transformer'
import type { Language } from '#types/content'
import { loadAccount } from '#services/account'
import { apiError } from '#services/i18n'
import { startSession } from '#services/sessions'
import {
  GoogleAccountError,
  linkGoogle,
  loginWithGoogle,
  unlinkGoogle,
  type GoogleProfile,
  type GuestOrigin,
} from '#services/google_accounts'
import { googleRedirectValidator } from '#validators/user'

/**
 * Ce qu'on veut faire avec Google, gardé en session entre le départ vers
 * Google et le retour.
 */
type GoogleIntent = {
  mode: 'login' | 'link'
  remember: boolean
  lang: Language | null
  /** Fuseau de l'appareil (null : inchangé, ou Kinshasa pour un nouveau compte). */
  timezone: string | null
  userId: number | null
  /** Invité connecté au départ vers Google (parcours d'entrée), sinon null. */
  guestId: number | null
}

const INTENT_KEY = 'google_intent'

/**
 * Page du front qui affiche le résultat (même domaine : chemin relatif,
 * jamais une adresse venue de la requête).
 *   /google?intent=login&status=ok
 *   /google?intent=link&status=error&code=E_GOOGLE_ALREADY_LINKED
 */
const FRONT_RESULT_PATH = '/google'

function frontUrl(mode: GoogleIntent['mode'], code: string | null) {
  const params = new URLSearchParams({ intent: mode })
  if (code) {
    params.set('status', 'error')
    params.set('code', code)
  } else {
    params.set('status', 'ok')
  }
  return `${FRONT_RESULT_PATH}?${params.toString()}`
}

/** Id de l'invité connecté, ou null (visiteur ou vrai compte). */
function guestIdOf(ctx: HttpContext) {
  const user = ctx.auth.user
  if (user && user.isGuest) {
    return user.id
  }
  return null
}

export function googleEnabled() {
  return Boolean(env.get('GOOGLE_CLIENT_ID')) && Boolean(env.get('GOOGLE_CLIENT_SECRET'))
}

export default class GoogleController {
  /**
   * Départ vers Google pour se connecter (ou créer un compte).
   */
  async redirect(ctx: HttpContext) {
    if (!googleEnabled()) {
      return ctx.response.redirect(frontUrl('login', 'E_GOOGLE_DISABLED'))
    }
    const { remember, lang, tz } = await ctx.request.validateUsing(googleRedirectValidator)

    let chosenLang: Language | null = null
    if (lang) {
      chosenLang = lang
    }
    const intent: GoogleIntent = {
      mode: 'login',
      remember: remember === true,
      lang: chosenLang,
      timezone: tz ?? null,
      userId: null,
      guestId: guestIdOf(ctx),
    }
    ctx.session.put(INTENT_KEY, intent)
    return ctx.ally.use('google').redirect()
  }

  /**
   * Départ vers Google pour relier Google au compte connecté (réglages).
   * Routes : auth puis verifiedEmail.
   */
  async linkRedirect(ctx: HttpContext) {
    if (!googleEnabled()) {
      return ctx.response.redirect(frontUrl('link', 'E_GOOGLE_DISABLED'))
    }
    const intent: GoogleIntent = {
      mode: 'link',
      remember: false,
      lang: null,
      timezone: null,
      userId: ctx.auth.getUserOrFail().id,
      guestId: null,
    }
    ctx.session.put(INTENT_KEY, intent)
    return ctx.ally.use('google').redirect()
  }

  /**
   * Retour de Google. Toujours une redirection vers le front, avec un code
   * d'erreur si besoin.
   */
  async callback(ctx: HttpContext) {
    const intent = ctx.session.pull(INTENT_KEY) as GoogleIntent | undefined
    let mode: GoogleIntent['mode'] = 'login'
    if (intent && intent.mode === 'link') {
      mode = 'link'
    }
    const fail = (code: string) => ctx.response.redirect(frontUrl(mode, code))

    if (!googleEnabled()) {
      return fail('E_GOOGLE_DISABLED')
    }
    const google = ctx.ally.use('google')
    if (google.accessDenied()) {
      return fail('E_GOOGLE_CANCELLED')
    }
    // Protection CSRF : le `state` renvoyé doit être celui du cookie
    if (google.stateMisMatch() || !intent) {
      return fail('E_GOOGLE_STATE')
    }
    if (google.hasError()) {
      return fail('E_GOOGLE_FAILED')
    }

    let profile: GoogleProfile
    try {
      const googleUser = await google.user()
      profile = {
        id: String(googleUser.id),
        email: googleUser.email ?? '',
        name: googleUser.name ?? '',
        emailVerified: googleUser.emailVerificationState === 'verified',
      }
    } catch (error) {
      // Message seul : l'objet d'erreur peut contenir la requête vers Google
      ctx.logger.error(`Google : profil impossible à obtenir (${(error as Error).message})`)
      return fail('E_GOOGLE_FAILED')
    }
    if (!profile.email || !profile.emailVerified) {
      return fail('E_GOOGLE_EMAIL_NOT_VERIFIED')
    }

    try {
      if (intent.mode === 'link') {
        const current = ctx.auth.user
        if (!current || current.id !== intent.userId) {
          return fail('E_GOOGLE_LOGIN_REQUIRED')
        }
        if (!current.emailVerified) {
          return fail('E_EMAIL_NOT_VERIFIED')
        }
        await linkGoogle(current, profile)
        return ctx.response.redirect(frontUrl('link', null))
      }

      let locale = intent.lang
      if (!locale) {
        // Langue du navigateur (pas celle d'un éventuel compte déjà connecté)
        locale = (i18nManager.getSupportedLocaleFor(ctx.request.languages()) ??
          i18nManager.defaultLocale) as Language
      }
      // Invité encore connecté au retour (même invité qu'au départ) : il
      // devient le compte Google, ou sa progression rejoint le compte trouvé.
      let guest: GuestOrigin | null = null
      if (intent.guestId !== null && guestIdOf(ctx) === intent.guestId) {
        guest = { id: intent.guestId, locale: intent.lang }
      }
      // Intention gardée avant cette version : pas de fuseau
      const user = await loginWithGoogle(profile, locale, guest, intent.timezone ?? null)
      await startSession(ctx, user, intent.remember)
      return ctx.response.redirect(frontUrl('login', null))
    } catch (error) {
      if (error instanceof GoogleAccountError) {
        return fail(error.code)
      }
      throw error
    }
  }

  /**
   * Délier Google (réglages). Refusé si le compte n'a pas de mot de passe.
   */
  async unlink({ auth, response, i18n, serialize }: HttpContext) {
    const user = auth.getUserOrFail()
    try {
      await unlinkGoogle(user)
    } catch (error) {
      if (error instanceof GoogleAccountError) {
        return response.unprocessableEntity(apiError(i18n, error.code, error.code))
      }
      throw error
    }
    return serialize(UserTransformer.transform(await loadAccount(user)))
  }
}
