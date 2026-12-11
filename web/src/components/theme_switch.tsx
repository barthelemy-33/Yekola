import { useI18n } from '../lib/i18n_context.tsx'
import { useTheme } from '../lib/theme_context.tsx'
import type { ThemeChoice } from '../lib/theme.ts'
import type { MessageKey } from '../i18n/types.ts'

const CHOICES: { value: ThemeChoice; key: MessageKey }[] = [
  { value: 'light', key: 'settings.theme.light' },
  { value: 'dark', key: 'settings.theme.dark' },
  { value: 'auto', key: 'settings.theme.auto' },
]

/** Thème : Clair / Sombre / Automatique (gardé sur l'appareil). */
export function ThemeSwitch() {
  const { t } = useI18n()
  const { choice, setChoice } = useTheme()
  const buttons = []
  for (const option of CHOICES) {
    let style = 'border-border text-muted'
    if (option.value === choice) {
      style = 'border-primary text-text'
    }
    buttons.push(
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === choice}
        onClick={() => setChoice(option.value)}
        className={`min-h-11 rounded-xl border-2 px-4 font-semibold ${style}`}
      >
        {t(option.key)}
      </button>
    )
  }
  return (
    <div role="group" aria-label={t('settings.theme')} className="flex flex-wrap gap-2">
      {buttons}
    </div>
  )
}
