import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../lib/i18n_context.tsx'
import type { ExerciseLanguage } from '../../lib/exercises.ts'
import {
  CONSOLE_MAX_LINES,
  PREVIEW_TIME_LIMIT_MS,
  previewDocument,
  readPreviewMessage,
  type ConsoleLine,
} from '../../lib/preview.ts'
import { Button } from '../button.tsx'

/*
 * Aperçu du code de l'élève (ne compte jamais pour la note).
 * HTML et CSS : la page, mise à jour pendant qu'il écrit, sans aucun script.
 * JS : « Lancer » exécute le code dans une iframe isolée ; la console montre
 * les console.log et les erreurs. Au bout de PREVIEW_TIME_LIMIT_MS, ou sur
 * « Arrêter », l'iframe est retirée : son Worker s'arrête avec elle.
 */

/** Page d'aperçu HTML/CSS : aucune permission (pas même les scripts). */
function MarkupPreview({ srcDoc }: { srcDoc: string }) {
  const { t } = useI18n()
  return (
    <iframe
      title={t('exercise.preview_title')}
      sandbox=""
      referrerPolicy="no-referrer"
      srcDoc={srcDoc}
      className="h-72 w-full rounded-xl border-2 border-border bg-white"
      data-testid="preview-frame"
    />
  )
}

export type RunStatus = 'idle' | 'running' | 'done' | 'stopped' | 'timeout' | 'unsupported'

function JsConsole({ code, runSignal }: { code: string; runSignal: number }) {
  const { t } = useI18n()
  const [run, setRun] = useState(0)
  // Iframe en vie (numéro du lancement) ; null : rien ne tourne.
  const [live, setLive] = useState<number | null>(null)
  const [status, setStatus] = useState<RunStatus>('idle')
  const [lines, setLines] = useState<ConsoleLine[]>([])
  const [truncated, setTruncated] = useState(false)
  const frame = useRef<HTMLIFrameElement>(null)
  const latestCode = useRef(code)
  const [srcDoc, setSrcDoc] = useState('')

  useEffect(() => {
    latestCode.current = code
  }, [code])

  function start() {
    const next = run + 1
    setRun(next)
    setLines([])
    setTruncated(false)
    setStatus('running')
    setSrcDoc(previewDocument('js', latestCode.current, null, next))
    setLive(next)
  }

  function stop() {
    setLive(null)
    setStatus('stopped')
  }

  // « Aperçu » sur téléphone : lance le code à l'ouverture
  const lastSignal = useRef(0)
  useEffect(() => {
    if (runSignal > lastSignal.current) {
      lastSignal.current = runSignal
      start()
    }
    // start lit l'état courant ; seul le signal doit relancer
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runSignal])

  // Délai maximum : l'iframe (et son Worker) est retirée quoi qu'il arrive.
  useEffect(() => {
    if (live === null) {
      return
    }
    const timer = window.setTimeout(() => {
      setLive(null)
      setStatus((current) => {
        if (current === 'running') {
          return 'timeout'
        }
        return current
      })
    }, PREVIEW_TIME_LIMIT_MS)
    return () => window.clearTimeout(timer)
  }, [live])

  useEffect(() => {
    if (live === null) {
      return
    }
    const current = live
    function onMessage(event: MessageEvent) {
      // Seulement l'iframe de ce lancement
      if (!frame.current || event.source !== frame.current.contentWindow) {
        return
      }
      const message = readPreviewMessage(event.data, current)
      if (!message) {
        return
      }
      if (message.type === 'done') {
        setStatus((value) => {
          if (value === 'running') {
            return 'done'
          }
          return value
        })
        return
      }
      if (message.type === 'unsupported') {
        setStatus('unsupported')
        setLive(null)
        return
      }
      if (message.type === 'truncated') {
        setTruncated(true)
        return
      }
      const line: ConsoleLine = { kind: message.type, text: message.text }
      setLines((previous) => {
        if (previous.length >= CONSOLE_MAX_LINES) {
          return previous
        }
        return [...previous, line]
      })
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [live])

  let iframe = null
  if (live !== null) {
    iframe = (
      <iframe
        key={live}
        ref={frame}
        title={t('exercise.runner_title')}
        sandbox="allow-scripts"
        referrerPolicy="no-referrer"
        srcDoc={srcDoc}
        className="hidden"
        data-testid="runner-frame"
      />
    )
  }

  const items = []
  let index = 0
  for (const line of lines) {
    let tone = 'text-[#eaf2fb]'
    let prefix = ''
    if (line.kind === 'error') {
      tone = 'text-[#ff8a8a]'
      prefix = '✗ '
    }
    if (line.kind === 'warn') {
      tone = 'text-[#f5d76e]'
    }
    items.push(
      <li key={index} className={`break-words whitespace-pre-wrap ${tone}`}>
        {prefix}
        {line.text}
      </li>
    )
    index++
  }

  let statusText = ''
  if (status === 'idle') {
    statusText = t('exercise.console_idle')
  }
  if (status === 'running') {
    statusText = t('exercise.console_running')
  }
  if (status === 'done' && lines.length === 0) {
    statusText = t('exercise.console_empty')
  }
  if (status === 'stopped') {
    statusText = t('exercise.console_stopped')
  }
  if (status === 'timeout') {
    statusText = t('exercise.console_timeout', { seconds: PREVIEW_TIME_LIMIT_MS / 1000 })
  }
  if (status === 'unsupported') {
    statusText = t('exercise.console_unsupported')
  }
  let more = null
  if (truncated) {
    more = <li className="text-[#a3b8cc]">{t('exercise.console_truncated')}</li>
  }

  let action = (
    <Button variant="secondary" onClick={start}>
      {t('exercise.run')}
    </Button>
  )
  if (status === 'running') {
    action = (
      <Button variant="secondary" onClick={stop}>
        {t('exercise.stop')}
      </Button>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {action}
      <div
        className="min-h-40 rounded-xl border-2 border-border bg-[#0f2740] p-3 font-mono text-sm"
        data-testid="console"
      >
        <p className="sr-only">{t('exercise.console')}</p>
        <ol className="flex flex-col gap-1" aria-live="polite">
          {items}
          {more}
        </ol>
        <p className="text-[#a3b8cc]" role="status" data-testid="console-status">
          {statusText}
        </p>
      </div>
      {iframe}
    </div>
  )
}

export function PreviewPanel({
  language,
  code,
  previewHtml,
  runSignal,
}: {
  language: ExerciseLanguage
  code: string
  previewHtml: string | null
  /** Augmente pour lancer le code JS (bouton « Aperçu » du téléphone). */
  runSignal: number
}) {
  const { t } = useI18n()
  // HTML/CSS : la page suit le code, avec un court délai (frappe rapide)
  const [shown, setShown] = useState(code)
  useEffect(() => {
    const timer = window.setTimeout(() => setShown(code), 300)
    return () => window.clearTimeout(timer)
  }, [code])

  let body = <JsConsole code={code} runSignal={runSignal} />
  if (language !== 'js') {
    body = <MarkupPreview srcDoc={previewDocument(language, shown, previewHtml)} />
  }
  return (
    <section aria-labelledby="preview-title" className="flex flex-col gap-3">
      <h2 id="preview-title" className="text-lg font-bold">
        {t('exercise.preview')}
      </h2>
      <p className="text-sm text-muted">{t('exercise.preview_note')}</p>
      {body}
    </section>
  )
}
