import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { api } from '../lib/api.ts'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { PATHS } from '../lib/redirects.ts'
import { useSubmit } from '../lib/use_submit.ts'
import type { Data, User } from '../lib/types.ts'
import { AuthLayout, OrSeparator } from '../components/auth_layout.tsx'
import { Checkbox, Field, PasswordField } from '../components/field.tsx'
import { Alert } from '../components/alert.tsx'
import { Button } from '../components/button.tsx'
import { GoogleButton } from '../components/google_button.tsx'
import { deviceTimezone } from '../lib/timezone.ts'

/** État passé par la page « mot de passe oublié » après un changement réussi. */
export interface LoginState {
  passwordChanged?: boolean
  email?: string
}

/** Connexion par email. Après succès, la garde envoie vers ?suite=… ou le cours. */
export default function Login() {
  const { t } = useI18n()
  const { signIn, user } = useAuth()
  // Invité : sa progression suit (devient celle du compte, ou y est ajoutée)
  let intro: string | undefined = undefined
  if (user && user.isGuest) {
    intro = t('login.guest_intro')
  }
  const location = useLocation()
  const state = (location.state ?? {}) as LoginState
  const { submitting, fieldErrors, error, run } = useSubmit()
  const [email, setEmail] = useState(state.email ?? '')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    await run(async () => {
      const response = await api.post<Data<User>>('/auth/login', {
        email,
        password,
        rememberMe: remember,
        timezone: deviceTimezone(),
      })
      signIn(response.data)
    })
  }

  let notice = null
  if (state.passwordChanged) {
    notice = <Alert tone="success">{t('login.password_changed')}</Alert>
  }

  return (
    <AuthLayout title={t('login.title')} intro={intro} back={PATHS.home}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {notice}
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
        <PasswordField
          label={t('auth.password')}
          value={password}
          onChange={setPassword}
          error={fieldErrors.password}
          autoComplete="current-password"
          required
        />
        <Link to={PATHS.forgot} className="self-end font-semibold text-link underline">
          {t('login.forgot')}
        </Link>
        <Checkbox
          label={t('auth.remember')}
          checked={remember}
          onChange={setRemember}
          hint={t('auth.remember_hint')}
        />
        <Button type="submit" loading={submitting}>
          {t('login.submit')}
        </Button>
      </form>
      <OrSeparator />
      <GoogleButton remember={remember} />
      <p className="text-center">
        {t('login.no_account')}{' '}
        <Link to={PATHS.signup} className="font-bold text-link underline">
          {t('login.signup_link')}
        </Link>
      </p>
    </AuthLayout>
  )
}
