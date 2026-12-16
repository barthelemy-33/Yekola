import { Link } from 'react-router'
import { useI18n } from '../lib/i18n_context.tsx'
import { NotFoundArt } from '../components/art/state_art.tsx'

export function NotFound() {
  const { t } = useI18n()
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 p-6 text-center">
      <NotFoundArt className="w-full max-w-56" />
      <h1 className="text-2xl font-bold">{t('not_found.title')}</h1>
      <p className="text-muted">{t('not_found.text')}</p>
      <Link to="/" className="font-semibold text-link underline">
        {t('common.back_home')}
      </Link>
    </main>
  )
}

export default NotFound
