import { useCallback, useState, type FormEvent } from 'react'
import { api } from '../../lib/api.ts'
import { useAuth } from '../../lib/auth_context.tsx'
import { useI18n } from '../../lib/i18n_context.tsx'
import type { Data, User } from '../../lib/types.ts'
import { useLoad } from '../../lib/use_load.ts'
import { useSubmit } from '../../lib/use_submit.ts'
import { Alert } from '../alert.tsx'
import { Button } from '../button.tsx'
import { Field } from '../field.tsx'
import { SkeletonCard } from '../skeleton.tsx'
import { SettingsCard } from './settings_card.tsx'

interface OnboardingData {
  answers: { dailyMinutes: number | null }
  choices: { dailyMinutes: number[] }
}

/** Nom affiché. */
function NameForm({ user }: { user: User }) {
  const { t } = useI18n()
  const { updateUser } = useAuth()
  const { submitting, fieldErrors, error, run } = useSubmit()
  const [name, setName] = useState(user.fullName ?? '')
  const [saved, setSaved] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSaved(false)
    const ok = await run(async () => {
      const response = await api.put<Data<User>>('/account/profile', { fullName: name })
      updateUser(response.data)
    })
    setSaved(ok)
  }

  let notice = null
  if (saved) {
    notice = <Alert tone="success">{t('settings.name_saved')}</Alert>
  }
  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      <Alert>{error}</Alert>
      {notice}
      <Field
        label={t('auth.full_name')}
        value={name}
        onChange={(value) => {
          setName(value)
          setSaved(false)
        }}
        error={fieldErrors.fullName}
        autoComplete="name"
        required
      />
      <Button type="submit" variant="secondary" loading={submitting}>
        {t('settings.save')}
      </Button>
    </form>
  )
}

/** Objectif quotidien : 5, 10, 15 ou 30 min par jour, ou aucun (même réponse que l'onboarding). */
function DailyGoal() {
  const { t } = useI18n()
  const load = useCallback(
    async () => (await api.get<Data<OnboardingData>>('/onboarding')).data,
    []
  )
  const loaded = useLoad(load)
  const { submitting, error, run } = useSubmit()
  const [chosen, setChosen] = useState<number | null | undefined>(undefined)
  const [saved, setSaved] = useState(false)

  if (loaded.loading) {
    return <SkeletonCard label={t('common.loading')} lines={1} />
  }
  if (!loaded.data) {
    return (
      <div className="flex flex-col gap-2">
        <Alert>{t('offline.text')}</Alert>
        <Button variant="secondary" onClick={loaded.reload}>
          {t('common.retry')}
        </Button>
      </div>
    )
  }
  let current = loaded.data.answers.dailyMinutes
  if (chosen !== undefined) {
    current = chosen
  }

  async function choose(minutes: number | null) {
    setSaved(false)
    const ok = await run(async () => {
      await api.put('/account/profile', { dailyMinutes: minutes })
    })
    if (ok) {
      setChosen(minutes)
    }
    setSaved(ok)
  }

  const options: { value: number | null; label: string }[] = []
  for (const minutes of loaded.data.choices.dailyMinutes) {
    options.push({ value: minutes, label: t('settings.minutes', { n: minutes }) })
  }
  options.push({ value: null, label: t('profile.goal_none') })
  const buttons = []
  for (const option of options) {
    const active = option.value === current
    let style = 'border-border text-muted'
    if (active) {
      style = 'border-primary text-text'
    }
    buttons.push(
      <button
        key={String(option.value)}
        type="button"
        aria-pressed={active}
        disabled={submitting}
        onClick={() => void choose(option.value)}
        className={`min-h-11 rounded-xl border-2 px-4 font-semibold ${style}`}
      >
        {option.label}
      </button>
    )
  }
  let notice = null
  if (saved) {
    notice = <Alert tone="success">{t('settings.daily_saved')}</Alert>
  }
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-bold">{t('settings.daily')}</h3>
      <p className="text-sm text-muted">{t('settings.daily_hint')}</p>
      <div role="group" aria-label={t('settings.daily')} className="flex flex-wrap gap-2">
        {buttons}
      </div>
      <Alert>{error}</Alert>
      {notice}
    </div>
  )
}

export function ProfileSection({ user }: { user: User }) {
  const { t } = useI18n()
  return (
    <SettingsCard id="settings-profile" title={t('settings.profile')}>
      <NameForm user={user} />
      <DailyGoal />
    </SettingsCard>
  )
}
