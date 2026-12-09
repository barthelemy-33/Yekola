import { useI18n } from '../lib/i18n_context.tsx'
import { LOCALES, type Locale } from '../i18n/types.ts'

/** Noms écrits dans leur propre langue, pour qu'on retrouve toujours la sienne. */
const NAMES: Record<Locale, string> = { fr: 'Français', en: 'English' }

export function LanguageSwitch() {
  const { locale, setLocale, t } = useI18n()
  const buttons = []
  for (const option of LOCALES) {
    let style = 'border-border text-muted'
    if (option === locale) {
      style = 'border-primary text-text'
    }
    buttons.push(
      <button
        key={option}
        type="button"
        lang={option}
        aria-pressed={option === locale}
        onClick={() => setLocale(option)}
        className={`min-h-11 rounded-xl border-2 px-4 font-semibold ${style}`}
      >
        {NAMES[option]}
      </button>
    )
  }
  return (
    <div role="group" aria-label={t('settings.language')} className="flex gap-2">
      {buttons}
    </div>
  )
}
