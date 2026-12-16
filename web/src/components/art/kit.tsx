import type { ReactNode } from 'react'
import { FLAME_CORE, FLAME_OUTER } from '../icons.tsx'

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
  orangeDark: '#D9661F',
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

/**
 * Flamme de série en relief (docs/design.md, section 14) : la forme de
 * l'icône de série (zone de 24), orange avec son cœur jaune. Coin haut gauche
 * en (x, y) ; scale 3 donne une flamme d'environ 40 × 60.
 */
export function Flame({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} data-art="flame">
      <path d={FLAME_OUTER} transform="translate(0 1)" fill={C.orangeDark} />
      <path d={FLAME_OUTER} fill={C.orange} />
      <path d={FLAME_CORE} fill={C.yellow} />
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

/** Fond rond doux qui suit le thème (derrière un dessin d'écran). */
export function SoftDisc({ x, y, r }: { x: number; y: number; r: number }) {
  return <circle cx={x} cy={y} r={r} fill="var(--yk-surface-2)" />
}

/** Cadenas jaune ouvert en relief (environ 56 × 70), coin haut gauche en (x, y). */
export function OpenLock({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="0" y="22" width="56" height="44" rx="10" fill={C.yellowDark} />
      <rect x="0" y="18" width="56" height="44" rx="10" fill={C.yellow} />
      <path
        d="M14 18V6a14 14 0 0 1 27-5"
        fill="none"
        stroke={C.frame}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="28" cy="38" r="6" fill={C.night} />
    </g>
  )
}

/** Ampoule (une idée), jaune, avec trois petits rayons. Centre du verre en (x, y). */
export function Bulb({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path
        d={`M${x - 14} ${y - 22}l-5-5M${x} ${y - 28}v-7M${x + 14} ${y - 22}l5-5`}
        stroke={C.yellowDark}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx={x} cy={y + 2} r="16" fill={C.yellowDark} />
      <circle cx={x} cy={y} r="16" fill={C.yellow} />
      <rect x={x - 8} y={y + 14} width="16" height="10" rx="3" fill={C.line} />
      <rect x={x - 5} y={y + 25} width="10" height="4" rx="2" fill={C.line} />
    </g>
  )
}

/** Fenêtre en relief (cadre qui suit le thème), avec ses trois points. */
export function Window({
  x,
  y,
  width,
  height,
  screen,
}: {
  x: number
  y: number
  width: number
  height: number
  screen: string
}) {
  return (
    <g>
      <rect x={x} y={y + 10} width={width} height={height} rx="18" fill={C.frameDark} />
      <rect x={x} y={y} width={width} height={height} rx="18" fill={C.frame} />
      <circle cx={x + 20} cy={y + 18} r="5" fill={C.orange} />
      <circle cx={x + 36} cy={y + 18} r="5" fill={C.yellow} />
      <circle cx={x + 52} cy={y + 18} r="5" fill={C.green} />
      <rect x={x + 10} y={y + 34} width={width - 20} height={height - 44} rx="10" fill={screen} />
    </g>
  )
}

/** Wifi barré dans un rond (hors ligne). */
export function NoWifi({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y + 6} r="34" fill={C.htmlDark} />
      <circle cx={x} cy={y} r="34" fill={C.orange} />
      <g
        transform={`translate(${x - 18} ${y - 18}) scale(1.5)`}
        fill="none"
        stroke={C.white}
        strokeWidth="2.6"
        strokeLinecap="round"
      >
        <path d="M2 8.8a15 15 0 0 1 20 0M5.5 12.4a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M3 3l18 18" />
        <circle cx="12" cy="19.5" r="0.8" fill={C.white} />
      </g>
    </g>
  )
}
