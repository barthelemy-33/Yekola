import type { ComponentType, ReactNode } from 'react'
import { Link } from 'react-router'
import { useI18n } from '../../lib/i18n_context.tsx'
import { useInstallState } from '../../lib/install.ts'
import { contactEmail } from '../../lib/contact.ts'
import { PATHS } from '../../lib/redirects.ts'
import { LOCALES, type Locale, type MessageKey } from '../../i18n/types.ts'
import { Alert } from '../alert.tsx'
import { Button } from '../button.tsx'
import { InstallAction } from '../install.tsx'
import { Reveal } from './reveal.tsx'
import {
  EditorArt,
  FeedbackArt,
  FreeArt,
  InstallArt,
  OfflineArt,
  ShortLessonsArt,
  StreakArt,
} from './section_art.tsx'

interface Feature {
  id: string
  Art: ComponentType<{ className?: string }>
  title: MessageKey
  text: MessageKey
}

/** Sections qui alternent dessin et texte, dans l'ordre. */
export const FEATURES: Feature[] = [
  { id: 'short', Art: ShortLessonsArt, title: 'home.short.title', text: 'home.short.text' },
  {
    id: 'feedback',
    Art: FeedbackArt,
    title: 'home.feedback.title',
    text: 'home.feedback.text',
  },
  { id: 'editor', Art: EditorArt, title: 'home.editor.title', text: 'home.editor.text' },
  { id: 'offline', Art: OfflineArt, title: 'home.offline.title', text: 'home.offline.text' },
  { id: 'streak', Art: StreakArt, title: 'home.streak.title', text: 'home.streak.text' },
  { id: 'free', Art: FreeArt, title: 'home.free.title', text: 'home.free.text' },
]

const NAMES: Record<Locale, string> = { fr: 'Français', en: 'English' }

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <h3 className="mb-1 font-bold text-white">{title}</h3>
      {children}
    </div>
  )
}

const FOOTER_LINK = 'min-h-11 content-center font-semibold text-[#BFD9F2] hover:text-white'

/**
 * Accueil, sous le haut de page (chargé juste après lui) : les sections
 * dessin + texte, « Installe l'app », puis la bande de fin bleu nuit avec le
 * dernier bouton et le bas de page en colonnes.
 */
export default function LandingRest({
  onStart,
  loading,
  disabled,
  error,
}: {
  onStart: () => void
  loading: boolean
  disabled: boolean
  /** Erreur du bouton de la bande de fin (null s'il n'a pas été utilisé). */
  error: string | null
}) {
  const { t, locale, setLocale } = useI18n()
  const install = useInstallState()

  const features = []
  let index = 0
  for (const feature of FEATURES) {
    // Grand écran : dessin et texte alternent gauche / droite
    let side = 'md:flex-row-reverse'
    let artFrom: 'left' | 'right' = 'right'
    if (index % 2 === 1) {
      side = 'md:flex-row'
      artFrom = 'left'
    }
    const titleId = `home-${feature.id}`
    features.push(
      <section
        key={feature.id}
        aria-labelledby={titleId}
        data-testid={`feature-${feature.id}`}
        className={`flex flex-col items-center gap-8 md:gap-16 ${side}`}
      >
        <Reveal from={artFrom} className="w-full max-w-xs md:max-w-sm md:flex-1">
          <feature.Art className="w-full" />
        </Reveal>
        <Reveal
          from="up"
          delay={120}
          className="flex flex-col gap-4 text-center md:flex-1 md:text-left"
        >
          <h2 id={titleId} className="text-4xl leading-tight font-extrabold text-link md:text-5xl">
            {t(feature.title)}
          </h2>
          <p className="text-lg text-muted">{t(feature.text)}</p>
        </Reveal>
      </section>
    )
    index++
  }

  // « Installe l'app » : rien si elle l'est déjà
  let installSection = null
  if (install !== 'installed') {
    let action = <InstallAction />
    if (install === 'unavailable') {
      action = <p className="text-muted">{t('home.install.phone')}</p>
    }
    installSection = (
      <section
        aria-labelledby="home-install"
        data-testid="feature-install"
        className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 px-6 pb-24 text-center"
      >
        <Reveal from="up" className="flex flex-col items-center gap-4">
          <h2
            id="home-install"
            className="text-4xl leading-tight font-extrabold text-link md:text-5xl"
          >
            {t('home.install.title')}
          </h2>
          <p className="text-lg text-muted">{t('home.install.text')}</p>
          {action}
        </Reveal>
        <Reveal from="zoom" delay={150} className="w-full max-w-[16rem]">
          <InstallArt className="w-full" />
        </Reveal>
      </section>
    )
  }

  let contact = null
  const email = contactEmail()
  if (email) {
    contact = (
      <a href={`mailto:${email}`} className={FOOTER_LINK}>
        {t('home.footer.contact')}
      </a>
    )
  }

  const languages = []
  for (const option of LOCALES) {
    let style = 'text-[#BFD9F2] hover:text-white'
    if (option === locale) {
      style = 'text-white underline'
    }
    languages.push(
      <button
        key={option}
        type="button"
        lang={option}
        aria-pressed={option === locale}
        onClick={() => setLocale(option)}
        className={`min-h-11 text-left font-semibold ${style}`}
      >
        {NAMES[option]}
      </button>
    )
  }

  return (
    <>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-28 px-6 py-20">{features}</div>
      {installSection}

      {/* Bande de fin bleu nuit (la même dans les deux thèmes), bord du haut arrondi */}
      <div className="relative mt-auto bg-[#12324F] text-white">
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="absolute bottom-full left-0 h-10 w-full md:h-20"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M0 80V40C240 0 480 0 720 30s480 50 720 10v40z" fill="#12324F" />
        </svg>
        <section
          aria-labelledby="home-final"
          className="mx-auto flex max-w-md flex-col items-center gap-6 px-6 pt-12 pb-16 text-center"
        >
          <Reveal from="up" className="flex w-full flex-col items-center gap-6">
            <h2 id="home-final" className="text-4xl leading-tight font-extrabold md:text-5xl">
              {t('home.final.title')}
            </h2>
            <Button
              onClick={onStart}
              loading={loading}
              disabled={disabled}
              className="landing-button landing-button-yellow w-full text-lg tracking-wide uppercase"
            >
              {t('home.final.button')}
            </Button>
            <Alert>{error}</Alert>
          </Reveal>
        </section>

        <footer className="border-t border-white/15 px-6 py-10">
          <nav
            aria-label={t('home.footer.label')}
            className="mx-auto grid max-w-5xl grid-cols-2 gap-8 text-sm md:grid-cols-3"
          >
            <FooterColumn title="Yekola">
              <Link to={PATHS.catalogue} className={FOOTER_LINK}>
                {t('home.footer.courses')}
              </Link>
              {contact}
            </FooterColumn>
            <FooterColumn title={t('home.footer.legal')}>
              <Link to={PATHS.privacy} className={FOOTER_LINK}>
                {t('legal.privacy')}
              </Link>
              <Link to={PATHS.terms} className={FOOTER_LINK}>
                {t('legal.terms')}
              </Link>
            </FooterColumn>
            <FooterColumn title={t('home.footer.language')}>{languages}</FooterColumn>
          </nav>
        </footer>
      </div>
    </>
  )
}
