import { lazy, Suspense, useState } from 'react'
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
import { CourseBadge } from '../components/course_badge.tsx'
import { Reveal } from '../components/landing/reveal.tsx'
import { HeroArt } from '../components/landing/hero_art.tsx'
import { deviceTimezone } from '../lib/timezone.ts'
import { takeDeletedNotice } from '../lib/deleted_notice.ts'

type Place = 'header' | 'top' | 'bottom'

/** Sous le haut de page : chargé juste après lui (le premier écran reste léger). */
const LandingRest = lazy(() => import('../components/landing/landing_rest.tsx'))

/** Cours présentés sous le haut de page (badges dessinés pour Yekola). */
const COURSES = [
  { icon: 'html', name: 'HTML' },
  { icon: 'css', name: 'CSS' },
  { icon: 'js', name: 'JavaScript' },
]

/** Gros bouton en relief de l'accueil (même ombre que les nœuds du chemin). */
const BIG = 'landing-button w-full text-lg uppercase tracking-wide'
/** Bouton blanc : relief par une bordure du bas plus épaisse. */
const BIG_SECONDARY = `${BIG} border-b-4`

/**
 * Accueil des visiteurs (parcours d'entrée), docs/design.md section 13 :
 * en-tête qui reste en haut, haut de page (dessin + titre + « Continuer »,
 * « J'ai déjà un compte », « Créer un compte », langue), bande des cours,
 * sections qui alternent dessin et texte, puis la bande de fin avec le bas
 * de page. Les blocs arrivent au défilement (Reveal).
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
  // Bouton utilisé : l'erreur s'affiche à côté de lui
  const [from, setFrom] = useState<Place>('top')

  async function continueAsGuest(place: Place) {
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

  /** Erreur affichée seulement à côté du bouton utilisé. */
  function errorAt(place: Place) {
    // L'en-tête n'a pas la place : son erreur s'affiche sous « Continuer »
    if (place === 'top' && (from === 'top' || from === 'header')) {
      return error
    }
    if (place === from) {
      return error
    }
    return null
  }

  const courses = []
  for (const course of COURSES) {
    courses.push(
      <li key={course.icon}>
        <Link
          to={PATHS.catalogue}
          className="flex min-h-11 items-center gap-3 rounded-xl px-2 font-bold tracking-wide text-muted uppercase hover:bg-surface-2"
        >
          <CourseBadge icon={course.icon} className="size-9" />
          {course.name}
        </Link>
      </li>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-border bg-bg/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5">
          <Logo className="h-9" />
          <Button
            onClick={() => continueAsGuest('header')}
            loading={submitting && from === 'header'}
            disabled={submitting}
            className="landing-button min-h-10 px-4 text-sm uppercase"
          >
            {t('home.header.start')}
          </Button>
        </div>
      </header>

      <main className="flex flex-col">
        <section className="mx-auto flex w-full max-w-5xl flex-col items-center gap-8 px-6 pt-8 pb-14 md:min-h-[calc(100dvh-4rem)] md:flex-row md:gap-12 md:py-12">
          <Reveal from="zoom" className="w-full max-w-[17rem] md:max-w-none md:flex-1">
            <HeroArt className="w-full" />
          </Reveal>
          <div className="flex w-full max-w-md flex-col items-center gap-6 text-center md:flex-1">
            <Alert tone="success">{deleted && t('home.account_deleted')}</Alert>
            <h1 className="text-3xl leading-tight font-extrabold md:text-4xl">
              {t('home.hero.title')}
            </h1>
            <div className="flex w-full flex-col gap-3">
              <Button
                onClick={() => continueAsGuest('top')}
                loading={submitting && from === 'top'}
                disabled={submitting}
                className={BIG}
              >
                {t('home.guest')}
              </Button>
              <Alert>{errorAt('top')}</Alert>
              <Link to={PATHS.login} className={buttonClass('secondary', BIG_SECONDARY)}>
                {t('home.login')}
              </Link>
              <Link to={PATHS.signup} className={buttonClass('secondary', BIG_SECONDARY)}>
                {t('home.start')}
              </Link>
            </div>
            <LanguageSwitch />
          </div>
        </section>

        <nav aria-label={t('home.courses.label')} className="border-y-2 border-border bg-surface">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-5 py-4">
            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              {courses}
            </ul>
          </div>
        </nav>

        <Suspense fallback={null}>
          <LandingRest
            onStart={() => continueAsGuest('bottom')}
            loading={submitting && from === 'bottom'}
            disabled={submitting}
            error={errorAt('bottom')}
          />
        </Suspense>
      </main>
    </div>
  )
}
