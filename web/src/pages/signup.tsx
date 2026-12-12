import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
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

/**
 * Inscription. Un seul champ mot de passe, avec l'œil pour le relire :
 * la confirmation demandée par l'API reçoit la même valeur.
 * Après l'inscription, la garde envoie vers l'onboarding.
 */
export default function Signup() {
  const { t, locale } = useI18n()
  const { signIn, user } = useAuth()
  // Invité : sa progression suit (devient celle du compte, ou y est ajoutée)
  let intro: string | undefined = undefined
  if (user && user.isGuest) {
    intro = t('signup.guest_intro')
  }
  const { submitting, fieldErrors, error, run } = useSubmit()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    await run(async () => {
      const response = await api.post<Data<User>>('/auth/signup', {
        fullName,
        email,
        password,
        passwordConfirmation: password,
        rememberMe: remember,
        locale,
        timezone: deviceTimezone(),
      })
      signIn(response.data)
    })
  }

  return (
    <AuthLayout title={t('signup.title')} intro={intro} back={PATHS.home}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert>{error}</Alert>
        <Field
          label={t('auth.full_name')}
          value={fullName}
          onChange={setFullName}
          error={fieldErrors.fullName}
          autoComplete="name"
          required
        />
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
          hint={t('auth.password_hint')}
          autoComplete="new-password"
          required
        />
        <Checkbox
          label={t('auth.remember')}
          checked={remember}
          onChange={setRemember}
          hint={t('auth.remember_hint')}
        />
        <Button type="submit" loading={submitting}>
          {t('signup.submit')}
        </Button>
      </form>
      <OrSeparator />
      <GoogleButton remember={remember} />
      <p className="text-center">
        {t('signup.has_account')}{' '}
        <Link to={PATHS.login} className="font-bold text-link underline">
          {t('signup.login_link')}
        </Link>
      </p>
    </AuthLayout>
  )
}
