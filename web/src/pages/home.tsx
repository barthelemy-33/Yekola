import { Link } from 'react-router'
import { useI18n } from '../lib/i18n_context.tsx'
import { PATHS } from '../lib/redirects.ts'
import { Logo } from '../components/logo.tsx'
import { LanguageSwitch } from '../components/language_switch.tsx'

/** Accueil des visiteurs : choix de la langue, inscription ou connexion. */
export default function Home() {
  const { t } = useI18n()
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-8 p-6 text-center">
      <Logo className="h-20" />
      <p className="text-xl">{t('app.tagline')}</p>
      <LanguageSwitch />
      <div className="flex w-full flex-col gap-3">
        <Link
          to={PATHS.signup}
          className="flex min-h-12 items-center justify-center rounded-xl bg-primary px-5 text-button font-bold text-on-primary shadow-[0_3px_0_#0f5fae]"
        >
          {t('home.start')}
        </Link>
        <Link
          to={PATHS.login}
          className="flex min-h-12 items-center justify-center rounded-xl border-2 border-border bg-surface px-5 font-bold text-link"
        >
          {t('home.login')}
        </Link>
      </div>
    </main>
  )
}
