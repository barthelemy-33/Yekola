import type { ReactNode } from 'react'

/**
 * Pièces communes des grands dessins de l'accueil, faits pour Yekola (pas de personnage copié,
 * pas d'image lourde : du SVG). Couleurs de marque fixes, les mêmes en thème
 * clair et sombre. Style « en relief » : chaque forme a une ombre pleine plus
 * foncée dessous, comme les nœuds du chemin. Décoratifs (aria-hidden) : le
 * texte à côté donne le sens.
 */
export const C = {
  blue: '#1B86EE',
  blueDark: '#1270CC',
  night: '#12324F',
  nightDark: '#0A2238',
  // Cadre du téléphone et du chronomètre : plus clair en thème sombre (index.css)
  frame: 'var(--yk-art-frame)',
  frameDark: 'var(--yk-art-frame-shadow)',
  yellow: '#FFC72C',
  yellowDark: '#E0A800',
  green: '#2BB673',
  greenDark: '#1A7F4B',
  greenLight: '#E3F7EC',
  orange: '#FF8A3D',
  html: '#E8622C',
  htmlDark: '#B9461A',
  css: '#7C4DDB',
  cssDark: '#5B34B0',
  white: '#FFFFFF',
  locked: '#A9B6C3',
  lockedDark: '#8595A5',
  line: '#D8E2EC',
  pale: '#E9F1F9',
  code: '#FF9C7A',
  codeBlue: '#7FD1FF',
}

export function Art({
  viewBox,
  className,
  testId = 'landing-art',
  children,
}: {
  viewBox: string
  className?: string
  testId?: string
  children: ReactNode
}) {
  return (
    <svg
      viewBox={viewBox}
      className={className}
      aria-hidden="true"
      focusable="false"
      data-testid={testId}
    >
      {children}
    </svg>
  )
}

/** Petite forme qui flotte doucement (décalage pour que tout ne bouge pas ensemble). */
export function Floating({ delay, children }: { delay: number; children: ReactNode }) {
  return (
    <g className="landing-float" style={{ animationDelay: `${delay}s` }}>
      {children}
    </g>
  )
}

/** Tuile en relief avec un symbole de code. */
export function Tile({
  x,
  y,
  rotate,
  face,
  shadow,
  ink,
  glyph,
}: {
  x: number
  y: number
  rotate: number
  face: string
  shadow: string
  ink: string
  glyph: string
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate} 35 35)`}>
      <rect y="7" width="70" height="70" rx="16" fill={shadow} />
      <rect width="70" height="70" rx="16" fill={face} />
      <path
        d={glyph}
        transform="translate(11 11) scale(2)"
        fill="none"
        stroke={ink}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  )
}

export const GLYPH_HTML = 'M9 8l-4 4 4 4M15 8l4 4-4 4M13.2 6.5l-2.4 11'
export const GLYPH_CSS =
  'M9 5.5c-1.7 0-2.3.8-2.3 2.2v2c0 1.3-.6 2.3-1.7 2.3 1.1 0 1.7 1 1.7 2.3v2c0 1.4.6 2.2 2.3 2.2M15 5.5c1.7 0 2.3.8 2.3 2.2v2c0 1.3.6 2.3 1.7 2.3-1.1 0-1.7 1-1.7 2.3v2c0 1.4-.6 2.2-2.3 2.2'
export const GLYPH_JS = 'M4 9.5h8M4 14.5h8M14 7l6 5-6 5'

/** Coche blanche dans un rond vert en relief. */
export function CheckBadge({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y + r * 0.18} r={r} fill={C.greenDark} />
      <circle cx={x} cy={y} r={r} fill={C.green} />
      <path
        d={`M${x - r * 0.42} ${y + r * 0.02}l${r * 0.28} ${r * 0.3} ${r * 0.56}-${r * 0.58}`}
        fill="none"
        stroke={C.white}
        strokeWidth={r * 0.22}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  )
}

/** Flamme de série (orange, cœur jaune). */
export function Flame({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M20 0c4 10 18 16 18 31a18 18 0 0 1-36 0c0-8 4-12 8-16 0 6 3 9 6 9-2-8 0-16 4-24z"
        fill={C.orange}
      />
      <path d="M20 23c3 5 8 8 8 14a8 8 0 0 1-16 0c0-5 4-8 8-14z" fill={C.yellow} />
    </g>
  )
}

export function Star({ x, y, size }: { x: number; y: number; size: number }) {
  const points = []
  for (let index = 0; index < 10; index++) {
    let radius = size
    if (index % 2 === 1) {
      radius = size * 0.45
    }
    const angle = (Math.PI / 5) * index - Math.PI / 2
    points.push(
      `${(x + radius * Math.cos(angle)).toFixed(1)},${(y + radius * Math.sin(angle)).toFixed(1)}`
    )
  }
  return (
    <polygon
      points={points.join(' ')}
      fill={C.yellow}
      stroke={C.yellowDark}
      strokeWidth={2}
      strokeLinejoin="round"
    />
  )
}

/** Grande branche et petite branche de notre étincelle (forme de l'icône de série, zone de 24). */
const SPARK_BIG =
  'M10 2.5c.7 4.6 2.4 6.3 7 7-4.6.7-6.3 2.4-7 7-.7-4.6-2.4-6.3-7-7 4.6-.7 6.3-2.4 7-7z'
const SPARK_SMALL = 'M18.5 14.5c.3 2 1 2.7 3 3-2 .3-2.7 1-3 3-.3-2-1-2.7-3-3 2-.3 2.7-1 3-3z'

/** Étincelle de série en relief (jaune), jamais une flamme. Coin haut gauche en (x, y). */
export function Spark({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d={SPARK_BIG} transform="translate(0 1)" fill={C.yellowDark} />
      <path d={SPARK_SMALL} transform="translate(0 1)" fill={C.yellowDark} />
      <path d={SPARK_BIG} fill={C.yellow} />
      <path d={SPARK_SMALL} fill={C.yellow} />
    </g>
  )
}
