import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../lib/i18n_context.tsx'

type CopyState = 'idle' | 'copied' | 'failed'

/**
 * Bloc de code d'une étape, avec « Copier ». Sans coloration (léger).
 * Le bloc défile horizontalement (voir .code-block) et se lit au clavier
 * (tabIndex : on peut le faire défiler avec les flèches). Sur téléphone, la
 * barre de défilement n'apparaît qu'en glissant : quand le code dépasse, une
 * petite indication le dit, jusqu'au premier glissement.
 */
export function CodeBlock({ code, language }: { code: string; language: string | null }) {
  const { t } = useI18n()
  const [copy, setCopy] = useState<CopyState>('idle')
  const [overflows, setOverflows] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pre = useRef<HTMLPreElement>(null)

  useEffect(() => {
    const element = pre.current
    if (!element) {
      return
    }
    const target = element
    function measure() {
      setOverflows(target.scrollWidth > target.clientWidth + 1)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [code])

  useEffect(() => {
    if (copy === 'idle') {
      return
    }
    const timer = window.setTimeout(() => setCopy('idle'), 2000)
    return () => window.clearTimeout(timer)
  }, [copy])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopy('copied')
    } catch {
      setCopy('failed')
    }
  }

  let label = t('lesson.copy')
  if (copy === 'copied') {
    label = t('lesson.copied')
  }
  if (copy === 'failed') {
    label = t('lesson.copy_failed')
  }
  let languageName = null
  if (language) {
    languageName = <span className="font-bold uppercase">{language}</span>
  }

  let hint = null
  if (overflows && !scrolled) {
    hint = <span className="text-xs">{t('lesson.code_scroll')}</span>
  }

  return (
    <figure className="overflow-hidden rounded-xl border-2 border-border">
      <figcaption className="flex items-center justify-between gap-2 bg-surface-2 px-3 py-1 text-sm text-muted">
        {languageName}
        {hint}
        <button
          type="button"
          onClick={handleCopy}
          className="ml-auto min-h-10 rounded-lg px-3 font-bold text-link"
          aria-live="polite"
        >
          {label}
        </button>
      </figcaption>
      <pre
        ref={pre}
        className="code-block"
        tabIndex={0}
        aria-label={t('lesson.code_label')}
        onScroll={() => setScrolled(true)}
      >
        <code>{code}</code>
      </pre>
    </figure>
  )
}
