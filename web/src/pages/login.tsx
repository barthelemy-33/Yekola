import { Link } from 'react-router'
import { useI18n } from '../lib/i18n_context.tsx'

/** Connexion : écran vide pour l'instant (F3). */
export default function Login() {
  const { t } = useI18n()
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-bold">{t('login.title')}</h1>
      <p className="text-muted">{t('login.soon')}</p>
      <Link to="/" className="font-semibold text-link underline">
        {t('common.back_home')}
      </Link>
    </main>
  )
}
