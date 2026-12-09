import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { Locale, MessageKey } from '../i18n/types.ts'
import { detectLocale, readStoredLocale, storeLocale, translate, type Vars } from './i18n.ts'
import { setApiLocale } from './api.ts'

interface I18nValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: MessageKey, vars?: Vars) => string
}

const I18nContext = createContext<I18nValue | null>(null)

/** Applique la langue partout où elle compte hors de React : <html lang> et l'API. */
function applyLocale(locale: Locale) {
  document.documentElement.lang = locale
  setApiLocale(locale)
}

function initialLocale(): Locale {
  const locale = detectLocale(readStoredLocale(), navigator.languages ?? [])
  applyLocale(locale)
  return locale
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)

  const setLocale = useCallback((next: Locale) => {
    storeLocale(next)
    applyLocale(next)
    setLocaleState(next)
  }, [])

  const t = useCallback((key: MessageKey, vars?: Vars) => translate(locale, key, vars), [locale])

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext)
  if (!value) {
    throw new Error('useI18n doit être utilisé dans <I18nProvider>')
  }
  return value
}
