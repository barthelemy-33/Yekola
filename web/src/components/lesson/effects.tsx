import { useEffect, useState, type CSSProperties } from 'react'
import type { ComboTier } from '../../lib/combo.ts'
import { useMediaQuery } from '../../lib/use_media.ts'

/*
 * Effets de récompense de la leçon (docs/design.md, section 10).
 * Seulement du déplacement et du fondu, courts. Quand le téléphone demande
 * moins de mouvement, les effets qui ne servent qu'à décorer (étoiles,
 * confettis, score qui monte) ne sont pas affichés du tout, et le CSS coupe
 * les autres animations (la coche est alors déjà dessinée).
 */

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

export function useReducedMotion(): boolean {
  return useMediaQuery(REDUCED_MOTION_QUERY)
}

/**
 * Barre d'avancement de la leçon. Sa couleur suit le combo (bleu, jaune,
 * orange) ; `shine` : un reflet la traverse à chaque nouvelle valeur (> 0).
 */
export function LessonProgressBar({
  percent,
  label,
  tier,
  shine,
}: {
  percent: number
  label: string
  tier: ComboTier
  shine: number
}) {
  let reflection = null
  if (shine > 0) {
    reflection = <span key={shine} className="progress-shine" aria-hidden="true" />
  }
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      data-tier={tier}
      className="lesson-progress"
    >
      <div className="lesson-progress-fill" style={{ width: `${percent}%` }}>
        <span className="progress-gloss" aria-hidden="true" />
        {reflection}
      </div>
    </div>
  )
}

/** Coche qui se dessine (trait SVG), dans la barre verte. */
export function DrawnCheck({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`drawn-check ${className ?? ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} />
    </svg>
  )
}

/** Directions des 6 étoiles (en pixels), autour de la coche. */
const STAR_DIRECTIONS = [
  [0, -30],
  [26, -15],
  [26, 15],
  [0, 30],
  [-26, 15],
  [-26, -15],
] as const

/** Petite explosion d'étoiles autour de la coche (bonne réponse). */
export function StarBurst() {
  const reduced = useReducedMotion()
  if (reduced) {
    return null
  }
  const stars = []
  let index = 0
  for (const [dx, dy] of STAR_DIRECTIONS) {
    const style = { '--dx': `${dx}px`, '--dy': `${dy}px` } as CSSProperties
    stars.push(
      <svg key={index} viewBox="0 0 24 24" className="burst-star" style={style}>
        <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z" />
      </svg>
    )
    index++
  }
  return (
    <span className="star-burst" aria-hidden="true" data-testid="star-burst">
      {stars}
    </span>
  )
}

const CONFETTI_COUNT = 20
const CONFETTI_COLORS = ['primary', 'accent', 'success', 'orange', 'pink'] as const

/**
 * Confettis légers (20 pièces) pour une leçon réussie. Positions calculées
 * (pas de hasard) : même rendu à chaque fois, rien à recalculer.
 */
export function Confetti() {
  const reduced = useReducedMotion()
  if (reduced) {
    return null
  }
  const pieces = []
  for (let index = 0; index < CONFETTI_COUNT; index++) {
    const style = {
      'left': `${(index * 37 + 7) % 100}%`,
      '--drift': `${((index * 53) % 80) - 40}px`,
      '--turn': `${180 + ((index * 71) % 360)}deg`,
      'animationDelay': `${(index % 5) * 0.09}s`,
    } as CSSProperties
    const color = CONFETTI_COLORS[index % CONFETTI_COLORS.length]
    pieces.push(<span key={index} className={`confetti-piece confetti-${color}`} style={style} />)
  }
  return (
    <div className="confetti" aria-hidden="true" data-testid="confetti">
      {pieces}
    </div>
  )
}

/** Durée du score qui monte, en millisecondes. */
const COUNT_UP_MS = 900

/**
 * Nombre qui monte de 0 à `target` (fin qui ralentit). Directement la valeur
 * finale si le téléphone demande moins de mouvement.
 */
export function useCountUp(target: number): number {
  const reduced = useReducedMotion()
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (reduced || typeof window.requestAnimationFrame !== 'function') {
      return
    }
    let frame = 0
    const start = performance.now()
    // Même horloge au départ et à chaque image (celle passée par
    // requestAnimationFrame n'a pas toujours la même origine).
    function tick() {
      const progress = Math.min(1, (performance.now() - start) / COUNT_UP_MS)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(target * eased))
      if (progress < 1) {
        frame = window.requestAnimationFrame(tick)
      }
    }
    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [target, reduced])

  if (reduced || typeof window.requestAnimationFrame !== 'function') {
    return target
  }
  return value
}
