import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { useI18n } from '../../lib/i18n_context.tsx'
import { lessonPath } from '../../lib/redirects.ts'
import type { PlanLevel } from '../../lib/types.ts'
import { IconCheck, IconClose } from '../icons.tsx'

/**
 * Guide : « Rappel du niveau », la liste des notions du niveau (titres des
 * leçons) et un lien vers l'introduction ou le rappel s'il est ouvert.
 */
export function GuidePanel({
  level,
  canOpenLessons,
  onClose,
}: {
  level: PlanLevel
  canOpenLessons: boolean
  onClose: () => void
}) {
  const { t } = useI18n()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  const items = []
  let reread = null
  for (const lesson of level.lessons) {
    if (lesson.kind !== 'lecon') {
      if (canOpenLessons && lesson.status !== 'locked' && reread === null) {
        let label = t('path.read_intro')
        if (lesson.kind === 'rappel') {
          label = t('path.read_rappel')
        }
        reread = (
          <Link to={lessonPath(lesson.id)} className="font-bold text-link underline">
            {label}
          </Link>
        )
      }
      continue
    }
    let mark = <span className="size-5 shrink-0" />
    if (lesson.status === 'completed') {
      mark = <IconCheck className="size-5 shrink-0 text-success" />
    }
    items.push(
      <li key={lesson.id} className="flex items-start gap-2">
        {mark}
        <span>{lesson.title}</span>
      </li>
    )
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-title"
        className="flex max-h-[85dvh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-t-2xl bg-surface p-5 sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            onClose()
          }
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="guide-title" className="text-xl font-bold">
              {t('path.guide_title')}
            </h2>
            <p className="text-muted">{level.title}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t('path.close')}
            className="grid size-11 shrink-0 place-items-center rounded-xl text-muted"
          >
            <IconClose />
          </button>
        </div>
        <p className="font-bold">{t('path.guide_text')}</p>
        <ul className="flex flex-col gap-2">{items}</ul>
        {reread}
      </div>
    </div>
  )
}
