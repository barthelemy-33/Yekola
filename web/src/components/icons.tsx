import type { ReactNode } from 'react'

/**
 * Icônes SVG de Yekola, dessinées pour l'app (pas de bibliothèque, pas d'emoji).
 * Elles prennent la couleur du texte (currentColor) et sont décoratives par défaut :
 * le texte à côté donne le sens.
 */
export interface IconProps {
  className?: string
}

export function Icon({ className = 'size-6', children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

/** Pas de connexion : trois ondes barrées. */
export function IconNoConnection({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M2 8.8a15 15 0 0 1 20 0" />
      <path d="M5.5 12.4a10 10 0 0 1 13 0" />
      <path d="M9 16a5 5 0 0 1 6 0" />
      <circle cx="12" cy="19.5" r="0.8" fill="currentColor" />
      <path d="M3 3l18 18" />
    </Icon>
  )
}

export function IconSun({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </Icon>
  )
}

export function IconMoon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
    </Icon>
  )
}

/** Œil : afficher le mot de passe. */
export function IconEye({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </Icon>
  )
}

/** Œil barré : masquer le mot de passe. */
export function IconEyeOff({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-2.6 3.5" />
      <path d="M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      <path d="M3 3l18 18" />
    </Icon>
  )
}

/** Flèche de retour. */
export function IconBack({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M15 5l-7 7 7 7" />
    </Icon>
  )
}

/** Enveloppe : email. */
export function IconMail({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </Icon>
  )
}

/* ---------- Navigation ---------- */

/** Mon cours : un chemin qui serpente entre deux points. */
export function IconPath({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="6" cy="19" r="2" />
      <circle cx="18" cy="5" r="2" />
      <path d="M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16" />
    </Icon>
  )
}

/** Cours (catalogue) : quatre cases. */
export function IconCourses({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
    </Icon>
  )
}

/** Profil : une tête et des épaules. */
export function IconUser({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </Icon>
  )
}

/** Stats (admin) : trois barres de hauteurs différentes, posées sur une ligne. */
export function IconStats({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M3 21h18" />
      <rect x="5" y="12" width="3.5" height="6" rx="1" />
      <rect x="10.25" y="5" width="3.5" height="13" rx="1" />
      <rect x="15.5" y="9" width="3.5" height="9" rx="1" />
    </Icon>
  )
}

/* ---------- Chemin d'un cours ---------- */

/** Leçon : étoile pleine. */
export function IconStar({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path
        d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"
        fill="currentColor"
      />
    </Icon>
  )
}

/** Introduction, rappel et Guide : livre ouvert. */
export function IconBook({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M12 6.5C10.3 5 7.7 4.5 3 4.5v14c4.7 0 7.3.5 9 2 1.7-1.5 4.3-2 9-2v-14c-4.7 0-7.3.5-9 2z" />
      <path d="M12 6.5v14" />
    </Icon>
  )
}

/** Exercice de fin de niveau : drapeau. */
export function IconFlag({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M5 21V4" />
      <path d="M5 4h12l-2.5 4.5L17 13H5" fill="currentColor" />
    </Icon>
  )
}

/** Terminé : coche. */
export function IconCheck({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4.5 12.5l5 5 10-11" />
    </Icon>
  )
}

/** Verrouillé : cadenas. */
export function IconLock({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </Icon>
  )
}

/** Fermer : croix. */
export function IconClose({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Icon>
  )
}

/* ---------- Série et XP ---------- */

/** Série de jours : étincelle (une grande, une petite), à nous (pas de flamme). */
export function IconStreak({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path
        d="M10 2.5c.7 4.6 2.4 6.3 7 7-4.6.7-6.3 2.4-7 7-.7-4.6-2.4-6.3-7-7 4.6-.7 6.3-2.4 7-7z"
        fill="currentColor"
      />
      <path d="M18.5 14.5c.3 2 1 2.7 3 3-2 .3-2.7 1-3 3-.3-2-1-2.7-3-3 2-.3 2.7-1 3-3z" />
    </Icon>
  )
}

/** XP : pierre taillée (hexagone avec ses facettes). */
export function IconXp({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M12 2.5l8 4.6v9.8l-8 4.6-8-4.6V7.1z" />
      <path d="M12 7l4 2.4v5.2L12 17l-4-2.4V9.4z" fill="currentColor" />
    </Icon>
  )
}
