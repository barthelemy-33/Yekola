import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router'
import { api } from '../lib/api.ts'
import { useAuth, useUser } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { homeFor } from '../lib/redirects.ts'
import { useSubmit } from '../lib/use_submit.ts'
import { useCooldown } from '../lib/use_cooldown.ts'
import type { Data, User } from '../lib/types.ts'
import { AuthLayout } from '../components/auth_layout.tsx'
import { Field, PasswordField } from '../components/field.tsx'
import { CodeInput } from '../components/code_input.tsx'
import { Alert } from '../components/alert.tsx'
import { Button } from '../components/button.tsx'
import { RESEND_DELAY_SECONDS } from './forgot_password.tsx'

/** Changer l'email (« Mauvais email ? ») : nouvel email + mot de passe actuel. */
function ChangeEmailForm({
  onDone,
  onCancel,
}: {
  onDone: (user: User) => void
  onCancel: () => void
}) {
  const { t } = useI18n()
  const { submitting, fieldErrors, error, run } = useSubmit()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    let updated: User | null = null
    const ok = await run(async () => {
      const response = await api.put<Data<User>>('/account/email', { email, password })
      updated = response.data
    })
    if (ok && updated) {
      onDone(updated)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Alert>{error}</Alert>
      <Field
        label={t('verify.new_email')}
        type="email"
        value={email}
        onChange={setEmail}
        error={fieldErrors.email}
        autoComplete="email"
        inputMode="email"
        required
      />
      <PasswordField
        label={t('verify.current_password')}
        value={password}
        onChange={setPassword}
        error={fieldErrors.password}
        autoComplete="current-password"
        required
      />
      <Button type="submit" loading={submitting}>
        {t('verify.change_submit')}
      </Button>
      <Button variant="secondary" onClick={onCancel}>
        {t('common.cancel')}
      </Button>
    </form>
  )
}

/**
 * Vérification de l'email : le code est parti à l'inscription.
 * Rien ne bloque : « Plus tard » ramène au cours.
 */
export default function VerifyEmail() {
  const { t } = useI18n()
  const { signIn } = useAuth()
  const user = useUser()
  const { submitting, fieldErrors, error, run } = useSubmit()
  const resend = useSubmit()
  const cooldown = useCooldown()
  const [code, setCode] = useState('')
  const [notice, setNotice] = useState('')
  const [changing, setChanging] = useState(false)

  // Invité : pas d'email à vérifier (il n'en a pas)
  if (user.emailVerified || user.email === null) {
    return <Navigate to={homeFor(user)} replace />
  }
  const email = user.email

  async function verify(value: string) {
    await run(async () => {
      const response = await api.post<Data<User>>('/account/email/verify', { code: value })
      signIn(response.data)
    })
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    await verify(code)
  }

  async function resendCode() {
    setNotice('')
    const ok = await resend.run(async () => {
      await api.post('/account/email/verification')
    })
    if (ok) {
      setNotice(t('code.resent'))
      cooldown.start(RESEND_DELAY_SECONDS)
    }
  }

  if (changing) {
    return (
      <AuthLayout title={t('verify.wrong_email')}>
        <ChangeEmailForm
          onCancel={() => setChanging(false)}
          onDone={(updated) => {
            signIn(updated)
            setChanging(false)
            setCode('')
            setNotice(t('verify.email_changed', { email: updated.email ?? '' }))
          }}
        />
      </AuthLayout>
    )
  }

  let resendLabel = t('code.resend')
  if (cooldown.remaining > 0) {
    resendLabel = t('code.resend_in', { seconds: cooldown.remaining })
  }
  // Les comptes sans mot de passe (Google) ont déjà un email vérifié par Google.
  let changeLink = null
  if (user.hasPassword) {
    changeLink = (
      <button
        type="button"
        onClick={() => setChanging(true)}
        className="font-semibold text-link underline"
      >
        {t('verify.wrong_email')}
      </button>
    )
  }

  return (
    <AuthLayout title={t('verify.title')} intro={t('verify.intro', { email })}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert tone="success">{notice}</Alert>
        <Alert>{resend.error}</Alert>
        <CodeInput
          value={code}
          onChange={setCode}
          error={fieldErrors.code ?? error}
          onComplete={(value) => void verify(value)}
        />
        <Button type="submit" loading={submitting}>
          {t('verify.submit')}
        </Button>
        <Button
          variant="secondary"
          onClick={resendCode}
          loading={resend.submitting}
          disabled={cooldown.remaining > 0}
        >
          {resendLabel}
        </Button>
        {changeLink}
        <Link to={homeFor(user)} className="text-center font-semibold text-link underline">
          {t('verify.later')}
        </Link>
      </form>
    </AuthLayout>
  )
}
