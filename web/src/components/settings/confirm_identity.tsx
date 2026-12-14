import { useState } from 'react'
import { api } from '../../lib/api.ts'
import { useI18n } from '../../lib/i18n_context.tsx'
import type { User } from '../../lib/types.ts'
import { RESEND_DELAY_SECONDS, useCooldown } from '../../lib/use_cooldown.ts'
import { useSubmit } from '../../lib/use_submit.ts'
import { Alert } from '../alert.tsx'
import { Button } from '../button.tsx'
import { CodeInput } from '../code_input.tsx'
import { PasswordField } from '../field.tsx'

/** Action sensible confirmée par un code (compte sans mot de passe). */
export type ConfirmAction = 'change_email' | 'delete_account'

/**
 * Preuve demandée par l'API pour une action sensible : le mot de passe
 * actuel, ou, pour un compte sans mot de passe (Google), le code reçu par
 * email.
 */
export function confirmation(user: User, value: string): { password: string } | { code: string } {
  if (user.hasPassword) {
    return { password: value }
  }
  return { code: value }
}

/**
 * Champ de confirmation : mot de passe actuel, ou « Recevoir un code » puis
 * les 6 chiffres (compte Google). `value` : ce que l'élève a saisi.
 */
export function ConfirmIdentity({
  user,
  action,
  value,
  onChange,
  error,
}: {
  user: User
  action: ConfirmAction
  value: string
  onChange: (value: string) => void
  error?: string
}) {
  const { t } = useI18n()
  const send = useSubmit()
  const cooldown = useCooldown()
  const [sent, setSent] = useState(false)

  if (user.hasPassword) {
    return (
      <PasswordField
        label={t('settings.current_password')}
        value={value}
        onChange={onChange}
        error={error}
        autoComplete="current-password"
        required
      />
    )
  }

  async function sendCode() {
    const ok = await send.run(async () => {
      await api.post('/account/confirmation-code', { action })
    })
    if (ok) {
      setSent(true)
      cooldown.start(RESEND_DELAY_SECONDS)
    }
  }

  let label = t('settings.get_code')
  if (sent) {
    label = t('code.resend')
  }
  if (cooldown.remaining > 0) {
    label = t('code.resend_in', { seconds: cooldown.remaining })
  }
  let codeInput = null
  let notice = null
  if (sent) {
    notice = <Alert tone="success">{t('settings.code_sent', { email: user.email ?? '' })}</Alert>
    codeInput = <CodeInput value={value} onChange={onChange} error={error} />
  }
  let hint = null
  if (!sent) {
    hint = <p className="text-sm text-muted">{t('settings.code_hint')}</p>
  }
  return (
    <div className="flex flex-col gap-3">
      {hint}
      <Alert>{send.error}</Alert>
      {notice}
      {codeInput}
      <Button
        variant="secondary"
        onClick={sendCode}
        loading={send.submitting}
        disabled={cooldown.remaining > 0}
      >
        {label}
      </Button>
    </div>
  )
}
