import { useState } from 'react'
import { Link } from 'react-router'
import { api, ApiError } from '../lib/api.ts'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { PATHS } from '../lib/redirects.ts'
import type { Data, User } from '../lib/types.ts'
import { useSubmit } from '../lib/use_submit.ts'
import { Alert } from '../components/alert.tsx'
import { Button, buttonClass } from '../components/button.tsx'
import { Logo } from '../components/logo.tsx'
import { LanguageSwitch } from '../components/language_switch.tsx'
import { deviceTimezone } from '../lib/timezone.ts'
import { takeDeletedNotice } from '../lib/deleted_notice.ts'

/**
 * Accueil des visiteurs (parcours d'entrée) : choix de la langue, puis
 * « Continuer » (compte invité, 2 leçons d'essai), ou
 * créer un compte, ou se connecter.
 *
 * Après « Continuer », la garde de la page envoie l'invité
 * vers l'onboarding, puis le choix d'un cours.
 */
export default function Home() {
  const { t, locale } = useI18n()
  const { signIn, refresh } = useAuth()
  const { submitting, error, run } = useSubmit()
  // Compte tout juste supprimé : un message, une seule fois
  const [deleted] = useState(takeDeletedNotice)

  async function continueAsGuest() {
    await run(async () => {
      try {
        const response = await api.post<Data<User>>('/guests', {
          locale,
          timezone: deviceTimezone(),
        })
        signIn(response.data)
      } catch (caught) {
        // Déjà connecté (autre onglet) : on relit simplement la session.
        if (caught instanceof ApiError && caught.code === 'E_ALREADY_LOGGED_IN') {
          await refresh()
          return
        }
        throw caught
      }
    })
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-8 p-6 text-center">
      <Logo className="h-20" />
      <Alert tone="success">{deleted && t('home.account_deleted')}</Alert>
      <div className="flex flex-col gap-2">
        <p className="text-xl">{t('app.tagline')}</p>
        <p className="text-muted">{t('home.pitch')}</p>
      </div>
      <LanguageSwitch />
      <div className="flex w-full flex-col gap-3">
        <Button onClick={continueAsGuest} loading={submitting} className="w-full">
          {t('home.guest')}
        </Button>
        <Alert>{error}</Alert>
        <Link to={PATHS.signup} className={buttonClass('secondary')}>
          {t('home.start')}
        </Link>
        <Link to={PATHS.login} className="min-h-11 content-center font-bold text-link underline">
          {t('home.login')}
        </Link>
      </div>
    </main>
  )
}
