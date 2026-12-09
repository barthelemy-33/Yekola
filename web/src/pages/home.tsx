import { Link } from 'react-router'
import { useI18n } from '../lib/i18n_context.tsx'
import { Logo } from '../components/logo.tsx'
import { LanguageSwitch } from '../components/language_switch.tsx'

/** Accueil provisoire (l'écran complet arrive en F2/F3). */
export default function Home() {
  const { t } = useI18n()
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-8 p-6 text-center">
      <Logo className="h-16" />
      <p className="text-xl">{t('app.tagline')}</p>
      <LanguageSwitch />
      <div className="flex w-full flex-col gap-3">
        <Link
          to="/login"
          className="flex min-h-12 items-center justify-center rounded-xl bg-primary px-5 text-button font-bold text-on-primary"
        >
          {t('home.start')}
        </Link>
        <Link to="/login" className="font-semibold text-link underline">
          {t('home.login')}
        </Link>
      </div>
    </main>
  )
}
