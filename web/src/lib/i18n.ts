import { fr } from '../i18n/fr.ts'
import { en } from '../i18n/en.ts'
import type { Locale, MessageKey, Messages } from '../i18n/types.ts'

export const LOCALE_STORAGE_KEY = 'yekola-lang'

const CATALOGS: Record<Locale, Messages> = { fr, en }

export function isLocale(value: unknown): value is Locale {
  return value === 'fr' || value === 'en'
}

/**
 * Choisit la langue de l'interface :
 * 1. celle gardée sur l'appareil ; 2. la première langue du navigateur
 * que l'on connaît ; 3. le français.
 * (Pour un élève connecté, la langue du compte passera avant : F3.)
 */
export function detectLocale(stored: string | null, browserLanguages: readonly string[]): Locale {
  if (isLocale(stored)) {
    return stored
  }
  for (const language of browserLanguages) {
    const code = language.toLowerCase().slice(0, 2)
    if (isLocale(code)) {
      return code
    }
  }
  return 'fr'
}

export function readStoredLocale(): string | null {
  try {
    return localStorage.getItem(LOCALE_STORAGE_KEY)
  } catch {
    return null
  }
}

export function storeLocale(locale: Locale) {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
    // Stockage indisponible (navigation privée) : le choix vaut pour cette visite.
  }
}

export type Vars = Record<string, string | number>

/** Remplace {nom} par la valeur donnée. Une variable absente reste visible telle quelle. */
export function translate(locale: Locale, key: MessageKey, vars?: Vars): string {
  let text = CATALOGS[locale][key]
  if (!vars) {
    return text
  }
  for (const name of Object.keys(vars)) {
    text = text.split(`{${name}}`).join(String(vars[name]))
  }
  return text
}

/** Vrai si la clé existe (pour les clés construites, comme `google.${code}`). */
export function isMessageKey(key: string): key is MessageKey {
  return key in fr
}
