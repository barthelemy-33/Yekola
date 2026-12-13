import { Link, Navigate } from 'react-router'
import { useUser } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { homeFor } from '../lib/redirects.ts'
import { AuthLayout } from '../components/auth_layout.tsx'
import { VerifyEmailForm } from '../components/verify_email_form.tsx'

/**
 * Vérification de l'email : le code est parti à l'inscription.
 * Rien ne bloque : « Plus tard » ramène au cours (seuls les exercices
 * demandent un email vérifié).
 */
export default function VerifyEmail() {
  const { t } = useI18n()
  const user = useUser()

  // Invité : pas d'email à vérifier (il n'en a pas)
  if (user.emailVerified || user.email === null) {
    return <Navigate to={homeFor(user)} replace />
  }

  return (
    <VerifyEmailForm
      user={{ ...user, email: user.email }}
      frame={(title, intro, body) => (
        <AuthLayout title={title} intro={intro}>
          {body}
        </AuthLayout>
      )}
      footer={
        <Link to={homeFor(user)} className="text-center font-semibold text-link underline">
          {t('verify.later')}
        </Link>
      }
    />
  )
}
