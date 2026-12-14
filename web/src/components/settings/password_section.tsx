import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { api, resetCsrfToken } from '../../lib/api.ts'
import { useI18n } from '../../lib/i18n_context.tsx'
import { PATHS } from '../../lib/redirects.ts'
import type { User } from '../../lib/types.ts'
import { useSubmit } from '../../lib/use_submit.ts'
import { Alert } from '../alert.tsx'
import { Button, buttonClass } from '../button.tsx'
import { PasswordField } from '../field.tsx'
import { SettingsCard } from './settings_card.tsx'

function ChangePasswordForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const { t } = useI18n()
  const { submitting, fieldErrors, error, run } = useSubmit()
  const [current, setCurrent] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const ok = await run(async () => {
      await api.put('/account/password', {
        currentPassword: current,
        password,
        passwordConfirmation: confirmation,
      })
    })
    if (ok) {
      // Session renouvelée par l'API : nouveau token CSRF à la prochaine requête
      resetCsrfToken()
      onDone()
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Alert>{error}</Alert>
      <PasswordField
        label={t('settings.current_password')}
        value={current}
        onChange={setCurrent}
        error={fieldErrors.currentPassword}
        autoComplete="current-password"
        required
      />
      <PasswordField
        label={t('forgot.new_password')}
        value={password}
        onChange={setPassword}
        error={fieldErrors.password}
        hint={t('auth.password_hint')}
        autoComplete="new-password"
        required
      />
      <PasswordField
        label={t('settings.password_confirmation')}
        value={confirmation}
        onChange={setConfirmation}
        error={fieldErrors.passwordConfirmation}
        autoComplete="new-password"
        required
      />
      <Button type="submit" loading={submitting}>
        {t('forgot.submit')}
      </Button>
      <Button variant="secondary" onClick={onCancel}>
        {t('common.cancel')}
      </Button>
    </form>
  )
}

/**
 * Mot de passe. Un compte Google sans mot de passe en crée un par « Mot de
 * passe oublié » (code par email), puis se reconnecte avec.
 */
export function PasswordSection({ user }: { user: User }) {
  const { t } = useI18n()
  const [changing, setChanging] = useState(false)
  const [changed, setChanged] = useState(false)

  if (!user.hasPassword) {
    return (
      <SettingsCard id="settings-password" title={t('settings.password')}>
        <p className="text-muted">{t('settings.no_password')}</p>
        <Link to={PATHS.forgot} className={buttonClass('secondary')}>
          {t('settings.create_password')}
        </Link>
      </SettingsCard>
    )
  }

  let notice = null
  if (changed) {
    notice = <Alert tone="success">{t('settings.password_changed')}</Alert>
  }
  let body = (
    <Button
      variant="secondary"
      onClick={() => {
        setChanging(true)
        setChanged(false)
      }}
    >
      {t('settings.change_password')}
    </Button>
  )
  if (changing) {
    body = (
      <ChangePasswordForm
        onCancel={() => setChanging(false)}
        onDone={() => {
          setChanging(false)
          setChanged(true)
        }}
      />
    )
  }
  return (
    <SettingsCard id="settings-password" title={t('settings.password')}>
      {notice}
      {body}
    </SettingsCard>
  )
}
