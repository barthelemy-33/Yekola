import { useEffect, useState, type CSSProperties } from 'react'
import type { ComboTier } from '../../lib/combo.ts'
import { useReducedMotion } from '../../lib/motion.ts'

/*
 * Effets de récompense de la leçon (docs/design.md, section 10).
 * Seulement du déplacement, de la taille et du fondu, courts. Quand le
 * téléphone demande moins de mouvement (ou « Effets : réduits » dans le
 * profil), les effets qui ne servent qu'à décorer (étoiles, confettis, score
 * qui monte, éclat de lumière) ne sont pas affichés du tout, et le CSS coupe
 * les autres animations (la coche est alors déjà dessinée).
 */

/** Jamais plus d'une quarantaine d'éléments animés en même temps. */
export const MAX_PIECES = 40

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

/** Étoile à 5 branches (24 × 24). */
const STAR_PATH = 'M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z'

/**
 * 12 étoiles en deux cercles : 6 proches (30 px), puis 6 plus loin (48 px),
 * plus petites et un peu après, entre les premières.
 */
export const STARS: { dx: number; dy: number; outer: boolean }[] = []
for (let index = 0; index < 12; index++) {
  const outer = index >= 6
  let radius = 30
  let angle = (index * 60 * Math.PI) / 180
  if (outer) {
    radius = 48
    angle = ((index * 60 + 30) * Math.PI) / 180
  }
  STARS.push({
    dx: Math.round(Math.sin(angle) * radius),
    dy: Math.round(-Math.cos(angle) * radius),
    outer,
  })
}

/** Explosion d'étoiles autour de la coche (bonne réponse). */
export function StarBurst() {
  const reduced = useReducedMotion()
  if (reduced) {
    return null
  }
  const stars = []
  let index = 0
  for (const star of STARS) {
    const style = { '--dx': `${star.dx}px`, '--dy': `${star.dy}px` } as CSSProperties
    let className = 'burst-star'
    if (star.outer) {
      className = 'burst-star burst-star-outer'
    }
    stars.push(
      <svg key={index} viewBox="0 0 24 24" className={className} style={style}>
        <path d={STAR_PATH} />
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

export const CONFETTI_COUNT = 36
const CONFETTI_COLORS = ['primary', 'accent', 'success', 'orange', 'pink'] as const

/**
 * Confettis légers (36 pièces) pour une leçon réussie. Positions calculées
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
      'animationDelay': `${(index % 6) * 0.08}s`,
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

/**
 * Score affiché chiffre par chiffre : chaque chiffre qui change saute un
 * peu (il est recréé, donc son animation repart).
 */
export function ScoreDigits({ value }: { value: number }) {
  const text = String(value)
  const digits = []
  for (let index = 0; index < text.length; index++) {
    // Clé : position depuis la droite et chiffre (les unités restent les unités).
    const fromRight = text.length - 1 - index
    const digit = text.charAt(index)
    digits.push(
      <span key={`${fromRight}-${digit}`} className="score-digit">
        {digit}
      </span>
    )
  }
  return <>{digits}</>
}

/** Nombre de rayons de l'éclat de lumière. */
export const LIGHT_RAYS = 10

/**
 * Éclat de lumière autour d'un nœud du chemin, quand on vient de terminer
 * sa leçon : un halo qui grandit et des rayons qui partent, une seule fois.
 */
export function LightBurst() {
  const reduced = useReducedMotion()
  if (reduced) {
    return null
  }
  const rays = []
  for (let index = 0; index < LIGHT_RAYS; index++) {
    const style = { '--angle': `${(index * 360) / LIGHT_RAYS}deg` } as CSSProperties
    rays.push(<span key={index} className="light-ray" style={style} />)
  }
  return (
    <span className="light-burst" aria-hidden="true" data-testid="light-burst">
      <span className="light-glow" />
      {rays}
    </span>
  )
}
