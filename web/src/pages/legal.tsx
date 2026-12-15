import { Link } from 'react-router'
import { useI18n } from '../lib/i18n_context.tsx'
import { contactEmail } from '../lib/contact.ts'
import { PATHS } from '../lib/redirects.ts'
import { Logo } from '../components/logo.tsx'
import { LEGAL, LEGAL_UPDATED, type LegalKind } from './legal_texts.ts'

/** Pages Confidentialité et Conditions : ouvertes à tous, connecté ou non. */
function LegalPage({ kind }: { kind: LegalKind }) {
  const { t, locale } = useI18n()
  const doc = LEGAL[locale][kind]
  const updated = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${LEGAL_UPDATED}T00:00:00Z`)
  )

  const sections = []
  for (const section of doc.sections) {
    const paragraphs = []
    for (const text of section.paragraphs ?? []) {
      paragraphs.push(<p key={text}>{text}</p>)
    }
    let list = null
    if (section.items) {
      const items = []
      for (const text of section.items) {
        items.push(<li key={text}>{text}</li>)
      }
      list = <ul className="flex list-disc flex-col gap-2 pl-5">{items}</ul>
    }
    sections.push(
      <section key={section.title} className="flex flex-col gap-2">
        <h2 className="text-lg font-bold">{section.title}</h2>
        {list}
        {paragraphs}
      </section>
    )
  }

  let other: { to: string; label: string } = { to: PATHS.terms, label: t('legal.terms') }
  if (kind === 'terms') {
    other = { to: PATHS.privacy, label: t('legal.privacy') }
  }
  let contact = null
  const email = contactEmail()
  if (email) {
    contact = (
      <p>
        {t('legal.contact')}{' '}
        <a href={`mailto:${email}`} className="font-semibold text-link underline">
          {email}
        </a>
      </p>
    )
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-6 px-5 pt-6 pb-12">
      <Link to={PATHS.home} className="self-start" aria-label={t('common.back_home')}>
        <Logo className="h-10" />
      </Link>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">{doc.title}</h1>
        <p className="text-sm text-muted">{t('legal.updated', { date: updated })}</p>
      </div>
      <p>{doc.intro}</p>
      {sections}
      {contact}
      <nav className="flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-4">
        <Link to={PATHS.home} className="font-semibold text-link underline">
          {t('common.back_home')}
        </Link>
        <Link to={other.to} className="font-semibold text-link underline">
          {other.label}
        </Link>
      </nav>
    </main>
  )
}

export function PrivacyPage() {
  return <LegalPage kind="privacy" />
}

export function TermsPage() {
  return <LegalPage kind="terms" />
}
