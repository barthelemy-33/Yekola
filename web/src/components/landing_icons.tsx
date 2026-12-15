import { Icon, type IconProps } from './icons.tsx'

/**
 * Icônes des sections de l'accueil (dessinées pour Yekola, même style que
 * icons.tsx : traits de 2 px, couleur du texte, décoratives).
 */

/** Leçons courtes : un chronomètre. */
export function IconShortLessons({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="13.5" r="7.5" />
      <path d="M12 9.5v4l2.5 2.5" />
      <path d="M10 2.5h4M12 2.5V6" />
      <path d="M18.5 6.5l1.5-1.5" />
    </Icon>
  )
}

/** Corrigé tout de suite : une bulle avec une coche. */
export function IconInstantFeedback({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4 4.5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-9l-5 4v-4H4a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z" />
      <path d="M8.5 10.5l2.5 2.5 4.5-5" />
    </Icon>
  )
}

/** Même sans connexion : un téléphone qui garde la leçon (flèche vers le bas). */
export function IconOfflineReady({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="6" y="2" width="12" height="20" rx="2.5" />
      <path d="M12 6.5v7M9 10.5l3 3 3-3" />
      <path d="M10.5 18h3" />
    </Icon>
  )
}

/** Gratuit pour commencer : une porte ouverte. */
export function IconFreeStart({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M3 21h18" />
      <path d="M5 21V3h10v18" />
      <path d="M15 3l4 2v16" />
      <circle cx="12" cy="12.5" r="0.8" fill="currentColor" />
    </Icon>
  )
}

/** Installe l'app : un téléphone avec un plus. */
export function IconInstallApp({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="6" y="2" width="12" height="20" rx="2.5" />
      <path d="M12 7.5v6M9 10.5h6" />
      <path d="M10.5 18h3" />
    </Icon>
  )
}
