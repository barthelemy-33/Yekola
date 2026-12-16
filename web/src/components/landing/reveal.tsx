import { useEffect, useRef, useState, type ReactNode } from 'react'
import { readEffects, REDUCED_MOTION_QUERY } from '../../lib/motion.ts'

export type RevealFrom = 'up' | 'left' | 'right' | 'zoom'

/** Montrer tout de suite, sans attendre le défilement ? */
function showAtOnce(): boolean {
  if (typeof IntersectionObserver === 'undefined') {
    return true
  }
  if (readEffects() === 'reduced') {
    return true
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

/**
 * Animation au défilement (accueil) : le bloc arrive (du bas, de la gauche,
 * de la droite, ou en grandissant) quand il entre à l'écran, une seule fois.
 * Sans IntersectionObserver ou avec moins de mouvement : visible tout de suite.
 */
export function Reveal({
  from = 'up',
  delay = 0,
  className = '',
  children,
}: {
  from?: RevealFrom
  /** Décalage en millisecondes (blocs voisins qui arrivent l'un après l'autre). */
  delay?: number
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(showAtOnce)

  useEffect(() => {
    const element = ref.current
    if (shown || !element) {
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Montré : l'effet se relance et son nettoyage arrête l'observateur
          if (entry.isIntersecting) {
            setShown(true)
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px' }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [shown])

  return (
    <div
      ref={ref}
      data-reveal={from}
      data-shown={shown}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal ${className}`}
    >
      {children}
    </div>
  )
}
