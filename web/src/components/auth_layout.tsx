import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Logo } from './logo.tsx'
import { LanguageSwitch } from './language_switch.tsx'
import { IconBack } from './icons.tsx'
import { useI18n } from '../lib/i18n_context.tsx'

interface AuthLayoutProps {
  title: string
  children: ReactNode
  /** Lien de retour (flèche en haut à gauche). */
  back?: string
  /** Texte d'introduction sous le titre. */
  intro?: ReactNode
}

/** Écrans de compte : une colonne, logo en haut, langue modifiable. */
export function AuthLayout({ title, children, back, intro }: AuthLayoutProps) {
  const { t } = useI18n()
  let backLink = <span className="size-11" />
  if (back) {
    backLink = (
      <Link
        to={back}
        aria-label={t('common.back')}
        className="flex size-11 items-center justify-center rounded-xl text-muted"
      >
        <IconBack />
      </Link>
    )
  }
  let introNode = null
  if (intro) {
    introNode = <p className="text-muted">{intro}</p>
  }
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-6 px-5 pt-4 pb-10">
      <header className="flex items-center justify-between">
        {backLink}
        <Link to="/" aria-label="Yekola">
          <Logo className="h-10" />
        </Link>
        <span className="size-11" />
      </header>
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">{title}</h1>
        {introNode}
      </div>
      {children}
      <footer className="mt-auto flex justify-center pt-6">
        <LanguageSwitch />
      </footer>
    </main>
  )
}

/** Séparateur « ou » entre le formulaire et Google. */
export function OrSeparator() {
  const { t } = useI18n()
  return (
    <div className="flex items-center gap-3 text-muted" aria-hidden="true">
      <span className="h-0.5 flex-1 bg-border" />
      {t('common.or')}
      <span className="h-0.5 flex-1 bg-border" />
    </div>
  )
}
