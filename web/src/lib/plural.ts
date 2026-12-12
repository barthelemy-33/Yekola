import type { Locale } from '../i18n/types.ts'

/**
 * Forme du pluriel à utiliser : en français, 0 et 1 sont au singulier
 * (« 0 jour », « 1 jour ») ; en anglais, seul 1 l'est (« 0 days »).
 */
export function plural(locale: Locale, count: number): 'one' | 'other' {
  if (new Intl.PluralRules(locale).select(count) === 'one') {
    return 'one'
  }
  return 'other'
}
