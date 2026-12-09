import { useEffect, useState } from 'react'
import { useI18n } from '../lib/i18n_context.tsx'

/** Temps laissé à la barre pour se remplir puis disparaître. */
export const TOP_PROGRESS_DONE_MS = 400

/**
 * Barre fine en haut de l'écran pendant un changement de page.
 * Elle n'apparaît qu'après 150 ms (CSS) : rien ne clignote si la page est rapide.
 */
export function TopProgress({ active }: { active: boolean }) {
  const { t } = useI18n()
  const [wasActive, setWasActive] = useState(active)
  const [finishing, setFinishing] = useState(false)

  // Fin du chargement : la barre se remplit, puis s'efface.
  if (active !== wasActive) {
    setWasActive(active)
    setFinishing(!active)
  }

  useEffect(() => {
    if (!finishing) {
      return
    }
    const timer = window.setTimeout(() => setFinishing(false), TOP_PROGRESS_DONE_MS)
    return () => window.clearTimeout(timer)
  }, [finishing])

  if (!active && !finishing) {
    return null
  }
  let className = 'top-progress'
  if (finishing) {
    className += ' top-progress-done'
  }
  return (
    <div className={className} role="progressbar" aria-label={t('loading.page')}>
      <div className="top-progress-bar" />
    </div>
  )
}
