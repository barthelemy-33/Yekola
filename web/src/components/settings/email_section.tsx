import { useState } from 'react'
import { useAuth } from '../../lib/auth_context.tsx'
import { useI18n } from '../../lib/i18n_context.tsx'
import type { User } from '../../lib/types.ts'
import { Alert } from '../alert.tsx'
import { Button } from '../button.tsx'
import { ChangeEmailForm, VerifyEmailForm } from '../verify_email_form.tsx'
import { SettingsCard } from './settings_card.tsx'

/**
 * Email : l'adresse et son état. « Changer » : nouvel email + mot de passe
 * (ou code pour un compte Google). Le changement est immédiat, les autres
 * appareils sont déconnectés, et le nouvel email se vérifie ici même.
 */
export function EmailSection({ user }: { user: User & { email: string } }) {
  const { t } = useI18n()
  const { signIn } = useAuth()
  const [changing, setChanging] = useState(false)
  const [changed, setChanged] = useState(false)
  const [verifying, setVerifying] = useState(false)

  let status = (
    <p className="text-sm font-bold text-success" data-testid="email-status">
      {t('settings.email_verified')}
    </p>
  )
  if (!user.emailVerified) {
    status = (
      <p className="text-sm font-bold text-error" data-testid="email-status">
        {t('settings.email_not_verified')}
      </p>
    )
  }

  let body = (
    <div className="flex flex-col gap-3">
      <div>
        <p className="font-bold break-all">{user.email}</p>
        {status}
      </div>
      <Button
        variant="secondary"
        onClick={() => {
          setChanging(true)
          setChanged(false)
        }}
      >
        {t('settings.change_email')}
      </Button>
    </div>
  )
  if (changing) {
    body = (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted">{t('settings.change_email_hint')}</p>
        <ChangeEmailForm
          user={user}
          onCancel={() => setChanging(false)}
          onDone={(updated) => {
            // Session renouvelée (les autres appareils sont déconnectés)
            signIn(updated)
            setChanging(false)
            setChanged(true)
            setVerifying(true)
          }}
        />
      </div>
    )
  }

  let notice = null
  if (changed) {
    notice = <Alert tone="success">{t('settings.email_changed', { email: user.email })}</Alert>
  }

  // Vérifier l'email ici, sans quitter les réglages
  let verify = null
  if (!changing && !user.emailVerified) {
    if (verifying) {
      verify = (
        <VerifyEmailForm
          user={user}
          onVerified={() => setVerifying(false)}
          frame={(_title, intro, form) => (
            <div className="flex flex-col gap-3">
              <p>{intro}</p>
              {form}
            </div>
          )}
        />
      )
    } else {
      verify = (
        <Button variant="secondary" onClick={() => setVerifying(true)}>
          {t('settings.verify_now')}
        </Button>
      )
    }
  }

  return (
    <SettingsCard id="settings-email" title={t('settings.email')}>
      {notice}
      {body}
      {verify}
    </SettingsCard>
  )
}
