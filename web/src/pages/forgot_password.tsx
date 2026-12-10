import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../lib/api.ts'
import { useI18n } from '../lib/i18n_context.tsx'
import { PATHS } from '../lib/redirects.ts'
import { useSubmit } from '../lib/use_submit.ts'
import { useCooldown } from '../lib/use_cooldown.ts'
import { AuthLayout } from '../components/auth_layout.tsx'
import { Field, PasswordField } from '../components/field.tsx'
import { CodeInput } from '../components/code_input.tsx'
import { Alert } from '../components/alert.tsx'
import { Button } from '../components/button.tsx'
import type { LoginState } from './login.tsx'

/** Délai avant de pouvoir redemander un code. */
export const RESEND_DELAY_SECONDS = 60

/**
 * Mot de passe oublié, en 2 étapes :
 * 1. l'email (l'API répond toujours pareil, qu'un compte existe ou non) ;
 * 2. le code à 6 chiffres et le nouveau mot de passe.
 */
export default function ForgotPassword() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { submitting, fieldErrors, error, run } = useSubmit()
  const resend = useSubmit()
  const cooldown = useCooldown()
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [resent, setResent] = useState(false)

  async function sendCode(event: FormEvent) {
    event.preventDefault()
    const ok = await run(async () => {
      await api.post('/auth/password/forgot', { email })
    })
    if (ok) {
      setStep('code')
      cooldown.start(RESEND_DELAY_SECONDS)
    }
  }

  async function resendCode() {
    setResent(false)
    const ok = await resend.run(async () => {
      await api.post('/auth/password/forgot', { email })
    })
    if (ok) {
      setResent(true)
      cooldown.start(RESEND_DELAY_SECONDS)
    }
  }

  async function reset(event: FormEvent) {
    event.preventDefault()
    const ok = await run(async () => {
      await api.post('/auth/password/reset', {
        email,
        code,
        password,
        passwordConfirmation: password,
      })
    })
    if (ok) {
      const state: LoginState = { passwordChanged: true, email }
      navigate(PATHS.login, { replace: true, state })
    }
  }

  if (step === 'email') {
    return (
      <AuthLayout title={t('forgot.title')} intro={t('forgot.intro')} back={PATHS.login}>
        <form onSubmit={sendCode} noValidate className="flex flex-col gap-4">
          <Alert>{error}</Alert>
          <Field
            label={t('auth.email')}
            type="email"
            value={email}
            onChange={setEmail}
            error={fieldErrors.email}
            autoComplete="email"
            inputMode="email"
            required
          />
          <Button type="submit" loading={submitting}>
            {t('forgot.send')}
          </Button>
        </form>
      </AuthLayout>
    )
  }

  let resendLabel = t('code.resend')
  if (cooldown.remaining > 0) {
    resendLabel = t('code.resend_in', { seconds: cooldown.remaining })
  }
  let resentNotice = null
  if (resent) {
    resentNotice = <Alert tone="success">{t('code.resent')}</Alert>
  }
  // Une erreur sur le code (invalide ou expiré) s'affiche sous les cases.
  let codeError = fieldErrors.code
  let generalError = error
  if (!codeError && error && !fieldErrors.password) {
    codeError = error
    generalError = ''
  }

  return (
    <AuthLayout
      title={t('forgot.title')}
      intro={t('forgot.code_sent', { email })}
      back={PATHS.login}
    >
      <form onSubmit={reset} noValidate className="flex flex-col gap-4">
        <Alert>{generalError}</Alert>
        {resentNotice}
        <Alert>{resend.error}</Alert>
        <CodeInput value={code} onChange={setCode} error={codeError} />
        <PasswordField
          label={t('forgot.new_password')}
          value={password}
          onChange={setPassword}
          error={fieldErrors.password}
          hint={t('auth.password_hint')}
          autoComplete="new-password"
          required
        />
        <Button type="submit" loading={submitting}>
          {t('forgot.submit')}
        </Button>
        <Button
          variant="secondary"
          onClick={resendCode}
          loading={resend.submitting}
          disabled={cooldown.remaining > 0}
        >
          {resendLabel}
        </Button>
        <button
          type="button"
          onClick={() => {
            setStep('email')
            setCode('')
          }}
          className="font-semibold text-link underline"
        >
          {t('forgot.other_email')}
        </button>
      </form>
    </AuthLayout>
  )
}
