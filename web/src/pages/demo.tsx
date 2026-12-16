import { useState } from 'react'
import { Link } from 'react-router'
import { useI18n } from '../lib/i18n_context.tsx'
import { useTheme } from '../lib/theme_context.tsx'
import type { ThemeChoice } from '../lib/theme.ts'
import { ApiError, getCsrfToken, resetCsrfToken } from '../lib/api.ts'
import { Button } from '../components/button.tsx'
import { Logo } from '../components/logo.tsx'
import { LanguageSwitch } from '../components/language_switch.tsx'
import { NoConnection } from '../components/no_connection.tsx'
import { SkeletonCard } from '../components/skeleton.tsx'
import { Spinner } from '../components/spinner.tsx'
import { LessonRetryArt, LessonVictoryArt } from '../components/art/lesson_end_art.tsx'
import { LevelUpArt } from '../components/art/level_up_art.tsx'
import { EmptyArt, ErrorArt, NoConnectionArt, NotFoundArt } from '../components/art/state_art.tsx'
import { IconMoon, IconStreak, IconSun } from '../components/icons.tsx'

/**
 * Page de vérification visuelle, en développement seulement (/demo) :
 * couleurs, thème, langue, animations de chargement, appel à l'API.
 * À retirer quand les vrais écrans existeront.
 */

const SWATCHES = [
  'bg',
  'surface',
  'surface-2',
  'border',
  'text',
  'muted',
  'primary',
  'link',
  'accent',
  'success',
  'error',
  'locked',
]

const THEME_CHOICES: {
  value: ThemeChoice
  key: 'settings.theme.light' | 'settings.theme.dark' | 'settings.theme.auto'
}[] = [
  { value: 'light', key: 'settings.theme.light' },
  { value: 'dark', key: 'settings.theme.dark' },
  { value: 'auto', key: 'settings.theme.auto' },
]

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export default function Demo() {
  const { t } = useI18n()
  const { choice, theme, setChoice } = useTheme()
  const [sending, setSending] = useState(false)
  const [apiResult, setApiResult] = useState('')

  async function callApi() {
    setSending(true)
    setApiResult('')
    try {
      resetCsrfToken()
      await getCsrfToken()
      setApiResult(t('demo.api_ok'))
    } catch (error) {
      let message = String(error)
      if (error instanceof ApiError) {
        message = `${error.code} (${error.status}) : ${error.message}`
      }
      setApiResult(message)
    } finally {
      setSending(false)
    }
  }

  const swatches = []
  for (const name of SWATCHES) {
    swatches.push(
      <li key={name} className="flex items-center gap-2 text-sm">
        <span
          className="size-8 rounded-lg border border-border"
          style={{ background: `var(--yk-${name})` }}
        />
        {name}
      </li>
    )
  }

  const themeButtons = []
  for (const option of THEME_CHOICES) {
    let style = 'border-border text-muted'
    if (option.value === choice) {
      style = 'border-primary text-text'
    }
    themeButtons.push(
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === choice}
        onClick={() => setChoice(option.value)}
        className={`min-h-11 rounded-xl border-2 px-4 font-semibold ${style}`}
      >
        {t(option.key)}
      </button>
    )
  }

  let themeIcon = <IconSun />
  if (theme === 'dark') {
    themeIcon = <IconMoon />
  }

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-8 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('demo.title')}</h1>
        <Logo className="h-10" />
      </header>

      {/* Illustrations (docs/design.md, section 14), pour valider le style */}
      <section className="flex flex-col gap-3" data-testid="demo-flame">
        <h2 className="text-lg font-bold">Flamme de série</h2>
        <div className="flex items-end gap-6">
          <IconStreak className="size-16 text-combo" />
          <IconStreak className="size-16 text-locked" active={false} />
          <IconStreak className="size-6 text-combo" />
          <IconStreak className="size-6 text-locked" active={false} />
        </div>
      </section>
      <section className="flex flex-col gap-6" data-testid="demo-illustrations">
        <h2 className="text-lg font-bold">Illustrations</h2>
        <figure className="flex flex-col items-center gap-2" data-testid="demo-art-victory">
          <LessonVictoryArt className="w-full max-w-56" />
          <figcaption className="font-bold">Leçon réussie</figcaption>
        </figure>
        <figure className="flex flex-col items-center gap-2" data-testid="demo-art-retry">
          <LessonRetryArt className="w-full max-w-56" />
          <figcaption className="font-bold">QCM raté</figcaption>
        </figure>
        <figure className="flex flex-col items-center gap-2" data-testid="demo-art-level">
          <LevelUpArt className="w-full max-w-56" />
          <figcaption className="font-bold">Niveau franchi</figcaption>
        </figure>
      </section>
      <section className="flex flex-col gap-6" data-testid="demo-states">
        <h2 className="text-lg font-bold">Écrans vides et d'erreur</h2>
        <figure className="flex flex-col items-center gap-2">
          <NotFoundArt className="w-full max-w-56" />
          <figcaption className="font-bold">Page introuvable</figcaption>
        </figure>
        <figure className="flex flex-col items-center gap-2">
          <NoConnectionArt className="w-full max-w-56" />
          <figcaption className="font-bold">Pas de connexion</figcaption>
        </figure>
        <figure className="flex flex-col items-center gap-2">
          <ErrorArt className="w-full max-w-56" />
          <figcaption className="font-bold">Erreur</figcaption>
        </figure>
        <figure className="flex flex-col items-center gap-2">
          <EmptyArt className="w-full max-w-56" />
          <figcaption className="font-bold">Aucun cours</figcaption>
        </figure>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          {themeIcon} {t('settings.theme')}
        </h2>
        <div className="flex flex-wrap gap-2">{themeButtons}</div>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">{swatches}</ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">{t('settings.language')}</h2>
        <LanguageSwitch />
        <p>{t('demo.welcome', { name: 'Mado', count: 3 })}</p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">API</h2>
        <div>
          <Button onClick={callApi} loading={sending}>
            {t('demo.api')}
          </Button>
        </div>
        <p aria-live="polite">{apiResult}</p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Chargement</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button loading>{t('common.sending')}</Button>
          <Button variant="secondary" loading>
            {t('common.sending')}
          </Button>
          <span className="text-primary">
            <Spinner className="size-8" />
          </span>
        </div>
        <SkeletonCard label={t('common.loading')} />
        <NoConnection onRetry={() => wait(1500)} />
        <Link to="/demo/lent" className="font-semibold text-link underline">
          Barre de progression : ouvrir une page lente (1,5 s)
        </Link>
      </section>
    </main>
  )
}
