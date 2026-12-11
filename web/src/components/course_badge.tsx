import type { ReactNode } from 'react'

/**
 * Badges des cours, dessinés pour Yekola (pas les logos officiels) :
 * HTML </>, CSS { }, JS =>, chacun avec sa couleur. Décoratifs : le titre
 * du cours est toujours écrit à côté.
 */
interface BadgeStyle {
  background: string
  ink: string
  glyph: ReactNode
}

const STYLES: Record<string, BadgeStyle> = {
  html: {
    background: '#E8622C',
    ink: '#FFFFFF',
    glyph: <path d="M9 8l-4 4 4 4M15 8l4 4-4 4M13.2 6.5l-2.4 11" />,
  },
  css: {
    background: '#7C4DDB',
    ink: '#FFFFFF',
    glyph: (
      <path d="M9 5.5c-1.7 0-2.3.8-2.3 2.2v2c0 1.3-.6 2.3-1.7 2.3 1.1 0 1.7 1 1.7 2.3v2c0 1.4.6 2.2 2.3 2.2M15 5.5c1.7 0 2.3.8 2.3 2.2v2c0 1.3.6 2.3 1.7 2.3-1.1 0-1.7 1-1.7 2.3v2c0 1.4-.6 2.2-2.3 2.2" />
    ),
  },
  js: {
    background: '#FFC72C',
    ink: '#12324F',
    glyph: <path d="M4 9.5h8M4 14.5h8M14 7l6 5-6 5" />,
  },
}

/** Cours sans badge prévu : livre ouvert sur fond bleu. */
const FALLBACK: BadgeStyle = {
  background: '#1B86EE',
  ink: '#FFFFFF',
  glyph: (
    <>
      <path d="M12 6.5C10.3 5 7.7 4.5 3 4.5v14c4.7 0 7.3.5 9 2 1.7-1.5 4.3-2 9-2v-14c-4.7 0-7.3.5-9 2z" />
      <path d="M12 6.5v14" />
    </>
  ),
}

export function badgeStyle(icon: string | null): BadgeStyle {
  if (icon && icon in STYLES) {
    return STYLES[icon] ?? FALLBACK
  }
  return FALLBACK
}

export function CourseBadge({
  icon,
  className = 'size-14',
}: {
  icon: string | null
  className?: string
}) {
  const style = badgeStyle(icon)
  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      focusable="false"
      data-badge={icon ?? 'default'}
    >
      <rect width="24" height="24" rx="6" fill={style.background} />
      <g
        transform="translate(2.4 2.4) scale(0.8)"
        fill="none"
        stroke={style.ink}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {style.glyph}
      </g>
    </svg>
  )
}
