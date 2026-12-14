import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../lib/api.ts'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { PATHS } from '../lib/redirects.ts'
import { useSubmit } from '../lib/use_submit.ts'
import { RESEND_DELAY_SECONDS, useCooldown } from '../lib/use_cooldown.ts'
import { AuthLayout } from '../components/auth_layout.tsx'
import { Field, PasswordField } from '../components/field.tsx'
import { CodeInput } from '../components/code_input.tsx'
import { Alert } from '../components/alert.tsx'
import { Button } from '../components/button.tsx'
import type { LoginState } from './login.tsx'

/**
 * Mot de passe oublié, en 2 étapes :
 * 1. l'email (l'API répond toujours pareil, qu'un compte existe ou non) ;
 * 2. le code à 6 chiffres et le nouveau mot de passe.
 *
 * Aussi pour un élève connecté (réglages : changer ou créer son mot de
 * passe) : son email est déjà rempli, et il est prévenu qu'il sera
 * déconnecté puis se reconnectera avec le nouveau mot de passe (l'API
 * ferme toutes les sessions, celle-ci comprise).
 */
export default function ForgotPassword() {
  const { t } = useI18n()
  const { user, forget } = useAuth()
  const connected = user !== null && !user.isGuest && user.email !== null
  const navigate = useNavigate()
  const { submitting, fieldErrors, error, run } = useSubmit()
  const resend = useSubmit()
  const cooldown = useCooldown()
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState(() => {
    if (user && connected) {
      return user.email ?? ''
    }
    return ''
  })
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
      // Le serveur a fermé la session : l'élève se reconnecte avec son nouveau mot de passe
      forget()
    }
  }

  // Élève connecté : page ouverte depuis les réglages
  let title = t('forgot.title')
  let back: string = PATHS.login
  let warning = null
  if (connected) {
    back = PATHS.settings
    title = t('forgot.change_title')
    if (user && !user.hasPassword) {
      title = t('forgot.create_title')
    }
    warning = <Alert tone="info">{t('forgot.logout_warning')}</Alert>
  }

  if (step === 'email' && connected) {
    return (
      <AuthLayout title={title} intro={t('forgot.connected_intro', { email })} back={back}>
        <form onSubmit={sendCode} noValidate className="flex flex-col gap-4">
          {warning}
          <Alert>{error || fieldErrors.email}</Alert>
          <Button type="submit" loading={submitting}>
            {t('forgot.send')}
          </Button>
        </form>
      </AuthLayout>
    )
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

  // Connecté : c'est forcément son email, pas d'« autre email »
  let otherEmail = null
  if (!connected) {
    otherEmail = (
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
    )
  }

  return (
    <AuthLayout title={title} intro={t('forgot.code_sent', { email })} back={back}>
      <form onSubmit={reset} noValidate className="flex flex-col gap-4">
        {warning}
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
        {otherEmail}
      </form>
    </AuthLayout>
  )
}
