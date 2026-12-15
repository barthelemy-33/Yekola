import { useState, type ComponentType } from 'react'
import { Link } from 'react-router'
import { api, ApiError } from '../lib/api.ts'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { PATHS } from '../lib/redirects.ts'
import type { Data, User } from '../lib/types.ts'
import { useSubmit } from '../lib/use_submit.ts'
import { useInstallState } from '../lib/install.ts'
import { contactEmail } from '../lib/contact.ts'
import type { MessageKey } from '../i18n/types.ts'
import { Alert } from '../components/alert.tsx'
import { Button, buttonClass } from '../components/button.tsx'
import { Logo } from '../components/logo.tsx'
import { LanguageSwitch } from '../components/language_switch.tsx'
import { InstallAction } from '../components/install.tsx'
import type { IconProps } from '../components/icons.tsx'
import {
  IconFreeStart,
  IconInstallApp,
  IconInstantFeedback,
  IconOfflineReady,
  IconShortLessons,
} from '../components/landing_icons.tsx'
import { deviceTimezone } from '../lib/timezone.ts'
import { takeDeletedNotice } from '../lib/deleted_notice.ts'

interface Feature {
  id: string
  Icon: ComponentType<IconProps>
  title: MessageKey
  text: MessageKey
}

/** Les sections qui défilent sous le haut de l'accueil, dans l'ordre. */
const FEATURES: Feature[] = [
  {
    id: 'short',
    Icon: IconShortLessons,
    title: 'home.short.title',
    text: 'home.short.text',
  },
  {
    id: 'feedback',
    Icon: IconInstantFeedback,
    title: 'home.feedback.title',
    text: 'home.feedback.text',
  },
  {
    id: 'offline',
    Icon: IconOfflineReady,
    title: 'home.offline.title',
    text: 'home.offline.text',
  },
  { id: 'free', Icon: IconFreeStart, title: 'home.free.title', text: 'home.free.text' },
  {
    id: 'install',
    Icon: IconInstallApp,
    title: 'home.install.title',
    text: 'home.install.text',
  },
]

/**
 * Accueil des visiteurs (parcours d'entrée). En haut, sans défiler : choix de
 * la langue, « Continuer » (compte invité, 2 leçons d'essai), créer un compte
 * ou se connecter. Dessous, des sections qui présentent Yekola, un rappel
 * « Essayer une leçon », puis le bas de page (Confidentialité, Conditions,
 * Contact).
 *
 * Après « Continuer », la garde de la page envoie l'invité
 * vers l'onboarding, puis le choix d'un cours.
 */
export default function Home() {
  const { t, locale } = useI18n()
  const { signIn, refresh } = useAuth()
  const { submitting, error, run } = useSubmit()
  const install = useInstallState()
  // Compte tout juste supprimé : un message, une seule fois
  const [deleted] = useState(takeDeletedNotice)
  // Bouton utilisé (haut ou bas) : l'erreur s'affiche à côté de lui
  const [from, setFrom] = useState<'top' | 'bottom'>('top')

  async function continueAsGuest(place: 'top' | 'bottom') {
    setFrom(place)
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

  let topError = null
  let bottomError = null
  if (from === 'top') {
    topError = error
  } else {
    bottomError = error
  }

  const features = []
  let index = 0
  for (const feature of FEATURES) {
    // Déjà installée : rien à proposer
    if (feature.id === 'install' && install === 'installed') {
      continue
    }
    let action = null
    if (feature.id === 'install') {
      action = <InstallAction />
      if (install === 'unavailable') {
        action = <p className="text-sm text-muted">{t('home.install.phone')}</p>
      }
    }
    // Grand écran : icône et texte alternent gauche / droite
    let side = 'md:flex-row'
    if (index % 2 === 1) {
      side = 'md:flex-row-reverse'
    }
    const titleId = `home-${feature.id}`
    features.push(
      <section
        key={feature.id}
        aria-labelledby={titleId}
        data-testid={`feature-${feature.id}`}
        className={`landing-reveal flex flex-col items-center gap-5 text-center md:gap-10 md:text-left ${side}`}
      >
        <div className="grid size-28 shrink-0 place-items-center rounded-3xl bg-surface-2 text-primary md:size-36">
          <feature.Icon className="size-14 md:size-18" />
        </div>
        <div className="flex flex-col items-center gap-3 md:items-start">
          <h2 id={titleId} className="text-2xl font-bold">
            {t(feature.title)}
          </h2>
          <p className="text-lg text-muted">{t(feature.text)}</p>
          {action}
        </div>
      </section>
    )
    index++
  }

  let contact = null
  const email = contactEmail()
  if (email) {
    contact = (
      <a href={`mailto:${email}`} className="min-h-11 content-center text-link underline">
        {t('home.footer.contact')}
      </a>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex flex-col">
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-8 p-6 text-center">
          <Logo className="h-20" />
          <Alert tone="success">{deleted && t('home.account_deleted')}</Alert>
          <div className="flex flex-col gap-2">
            <h1 className="text-xl font-normal">{t('app.tagline')}</h1>
            <p className="text-muted">{t('home.pitch')}</p>
          </div>
          <LanguageSwitch />
          <div className="flex w-full flex-col gap-3">
            <Button
              onClick={() => continueAsGuest('top')}
              loading={submitting && from === 'top'}
              disabled={submitting}
              className="w-full"
            >
              {t('home.guest')}
            </Button>
            <Alert>{topError}</Alert>
            <Link to={PATHS.signup} className={buttonClass('secondary')}>
              {t('home.start')}
            </Link>
            <Link
              to={PATHS.login}
              className="min-h-11 content-center font-bold text-link underline"
            >
              {t('home.login')}
            </Link>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-3xl flex-col gap-20 px-6 py-12">{features}</div>

        <section
          aria-labelledby="home-cta"
          className="landing-reveal mx-auto flex w-full max-w-md flex-col items-center gap-5 px-6 pt-8 pb-16 text-center"
        >
          <h2 id="home-cta" className="text-2xl font-bold">
            {t('home.cta.title')}
          </h2>
          <Button
            onClick={() => continueAsGuest('bottom')}
            loading={submitting && from === 'bottom'}
            disabled={submitting}
            className="w-full"
          >
            {t('home.cta.button')}
          </Button>
          <Alert>{bottomError}</Alert>
        </section>
      </main>

      <footer className="mt-auto border-t border-border px-6 py-6">
        <nav
          aria-label={t('home.footer.label')}
          className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-6 gap-y-1 text-sm"
        >
          <Link to={PATHS.privacy} className="min-h-11 content-center text-link underline">
            {t('legal.privacy')}
          </Link>
          <Link to={PATHS.terms} className="min-h-11 content-center text-link underline">
            {t('legal.terms')}
          </Link>
          {contact}
        </nav>
      </footer>
    </div>
  )
}
