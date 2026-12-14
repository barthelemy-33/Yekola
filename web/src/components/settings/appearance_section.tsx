import { useI18n } from '../../lib/i18n_context.tsx'
import { MotionSettings } from '../effects_switch.tsx'
import { LanguageSwitch } from '../language_switch.tsx'
import { ThemeSwitch } from '../theme_switch.tsx'
import { SettingsCard } from './settings_card.tsx'

/** Thème, langue, effets, sons et vibrations (aussi pour un visiteur ou un invité). */
export function AppearanceSection() {
  const { t } = useI18n()
  return (
    <SettingsCard id="settings-appearance" title={t('settings.appearance')}>
      <div className="flex flex-col gap-2">
        <h3 className="font-bold">{t('settings.theme')}</h3>
        <ThemeSwitch />
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="font-bold">{t('settings.language')}</h3>
        <LanguageSwitch />
      </div>
      <MotionSettings />
    </SettingsCard>
  )
}
