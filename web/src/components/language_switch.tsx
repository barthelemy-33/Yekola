import { useI18n } from '../lib/i18n_context.tsx'
import { useAuth } from '../lib/auth_context.tsx'
import { api } from '../lib/api.ts'
import { LOCALES, type Locale } from '../i18n/types.ts'

/** Noms écrits dans leur propre langue, pour qu'on retrouve toujours la sienne. */
const NAMES: Record<Locale, string> = { fr: 'Français', en: 'English' }

export function LanguageSwitch() {
  const { locale, setLocale, t } = useI18n()
  const { user } = useAuth()

  function choose(option: Locale) {
    setLocale(option)
    // Élève connecté : la langue du compte suit (interface et catalogue).
    if (user && user.locale !== option) {
      api.put('/account/locale', { locale: option }).catch(() => {
        // Pas grave : l'interface a déjà changé, le compte suivra au prochain choix.
      })
    }
  }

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
        onClick={() => choose(option)}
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
