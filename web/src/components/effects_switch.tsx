import { useI18n } from '../lib/i18n_context.tsx'
import { storeEffects, useEffectsChoice, type EffectsChoice } from '../lib/motion.ts'
import { canVibrate, setVibrationsEnabled, useVibrationsEnabled } from '../lib/vibration.ts'
import { setSoundsEnabled, useSoundsEnabled } from '../lib/sounds.ts'
import type { MessageKey } from '../i18n/types.ts'

/** Groupe de boutons à choix unique (même style que le choix du thème). */
export function Choices<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: T; key: MessageKey }[]
  value: T
  onChange: (value: T) => void
}) {
  const { t } = useI18n()
  const buttons = []
  for (const option of options) {
    let style = 'border-border text-muted'
    if (option.value === value) {
      style = 'border-primary text-text'
    }
    buttons.push(
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className={`min-h-11 rounded-xl border-2 px-4 font-semibold ${style}`}
      >
        {t(option.key)}
      </button>
    )
  }
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {buttons}
    </div>
  )
}

const EFFECTS: { value: EffectsChoice; key: MessageKey }[] = [
  { value: 'normal', key: 'settings.effects.normal' },
  { value: 'reduced', key: 'settings.effects.reduced' },
]

/** Effets : Normal / Réduits (gardé sur l'appareil). */
export function EffectsSwitch() {
  const { t } = useI18n()
  const choice = useEffectsChoice()
  return (
    <Choices
      label={t('settings.effects')}
      options={EFFECTS}
      value={choice}
      onChange={storeEffects}
    />
  )
}

const VIBRATIONS: { value: 'on' | 'off'; key: MessageKey }[] = [
  { value: 'on', key: 'settings.vibrations.on' },
  { value: 'off', key: 'settings.vibrations.off' },
]

/** Vibrations : Activées / Désactivées. Absent si le téléphone ne sait pas vibrer (iPhone). */
export function VibrationsSwitch() {
  const { t } = useI18n()
  const enabled = useVibrationsEnabled()
  let value: 'on' | 'off' = 'off'
  if (enabled) {
    value = 'on'
  }
  return (
    <Choices
      label={t('settings.vibrations')}
      options={VIBRATIONS}
      value={value}
      onChange={(next) => setVibrationsEnabled(next === 'on')}
    />
  )
}

const SOUNDS: { value: 'on' | 'off'; key: MessageKey }[] = [
  { value: 'on', key: 'settings.sounds.on' },
  { value: 'off', key: 'settings.sounds.off' },
]

/** Sons : Activés / Désactivés (gardé sur l'appareil). */
export function SoundsSwitch() {
  const { t } = useI18n()
  const enabled = useSoundsEnabled()
  let value: 'on' | 'off' = 'off'
  if (enabled) {
    value = 'on'
  }
  return (
    <Choices
      label={t('settings.sounds')}
      options={SOUNDS}
      value={value}
      onChange={(next) => setSoundsEnabled(next === 'on')}
    />
  )
}

/** Effets, sons et vibrations, avec leur titre (Vibrations : seulement si possible). */
export function MotionSettings() {
  const { t } = useI18n()
  let vibrations = null
  if (canVibrate()) {
    vibrations = (
      <div className="flex flex-col gap-2">
        <h3 className="font-bold">{t('settings.vibrations')}</h3>
        <VibrationsSwitch />
      </div>
    )
  }
  return (
    <>
      <div className="flex flex-col gap-2">
        <h3 className="font-bold">{t('settings.effects')}</h3>
        <p className="text-sm text-muted">{t('settings.effects.hint')}</p>
        <EffectsSwitch />
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="font-bold">{t('settings.sounds')}</h3>
        <p className="text-sm text-muted">{t('settings.sounds.hint')}</p>
        <SoundsSwitch />
      </div>
      {vibrations}
    </>
  )
}
