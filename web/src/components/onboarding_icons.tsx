import type { ReactNode } from 'react'
import { Icon } from './icons.tsx'

/**
 * Icônes des réponses de l'onboarding (dessinées pour Yekola, même style que
 * icons.tsx). Décoratives : le libellé à côté donne le sens. Les sources
 * (WhatsApp, Facebook…) ont des icônes génériques, jamais le logo de la marque.
 */

const GOALS: Record<string, ReactNode> = {
  // Une mallette
  trouver_emploi: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8.5 7V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2" />
      <path d="M3 12.5h18" />
    </>
  ),
  // Deux flèches qui tournent
  changer_de_metier: (
    <>
      <path d="M4.5 10a8 8 0 0 1 14-3.5L20 8" />
      <path d="M20 3.5V8h-4.5" />
      <path d="M19.5 14a8 8 0 0 1-14 3.5L4 16" />
      <path d="M4 20.5V16h4.5" />
    </>
  ),
  // Un ordinateur portable
  freelance: (
    <>
      <rect x="4" y="5" width="16" height="11" rx="1.5" />
      <path d="M2 19.5h20" />
    </>
  ),
  // Une fusée
  creer_projet: (
    <>
      <path d="M12 2.5c3 2.2 4.5 5.7 4.5 9.5L15 15.5H9L7.5 12c0-3.8 1.5-7.3 4.5-9.5z" />
      <circle cx="12" cy="9.5" r="1.5" />
      <path d="M9 15.5l-2.5 3 3-.5M15 15.5l2.5 3-3-.5" />
      <path d="M12 18v3" />
    </>
  ),
  // Un chapeau de diplômé
  etudes: (
    <>
      <path d="M2 9.5l10-5 10 5-10 5z" />
      <path d="M6 11.5v4.5c3 2.5 9 2.5 12 0v-4.5" />
      <path d="M22 9.5v6" />
    </>
  ),
  // Une ampoule
  curiosite: (
    <>
      <path d="M12 3a6 6 0 0 0-3.8 10.6c.6.6.8 1.3.8 2.4h6c0-1.1.2-1.8.8-2.4A6 6 0 0 0 12 3z" />
      <path d="M9.5 19h5M10.5 21.5h3" />
    </>
  ),
}

const SOURCES: Record<string, ReactNode> = {
  // Deux personnes qui se parlent
  bouche_a_oreille: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 20a5.5 5.5 0 0 1 11 0" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M16 14.6a4.5 4.5 0 0 1 5 4.9" />
    </>
  ),
  // Une bulle de discussion
  whatsapp: (
    <path d="M4 4.5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-9l-5 4v-4H4a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z" />
  ),
  // Un pouce levé
  facebook: (
    <>
      <path d="M7 11v9H4v-9z" />
      <path d="M7 11l3.5-6.5c1.4 0 2.5 1 2.5 2.5l-.5 3h5.5a2 2 0 0 1 2 2.3l-1.1 5.9a2 2 0 0 1-2 1.8H7" />
    </>
  ),
  // Une note de musique
  tiktok: (
    <>
      <path d="M9 18V5.5l11-2V16" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="17.5" cy="16" r="2.5" />
    </>
  ),
  // Un écran avec un bouton lecture
  youtube: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="3.5" />
      <path d="M10 9l5 3-5 3z" />
    </>
  ),
  // Un appareil photo
  instagram: (
    <>
      <path d="M3.5 8.5a1.5 1.5 0 0 1 1.5-1.5h2.5l2-2.5h5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  // Une enveloppe
  telegram: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M3.5 7l8.5 6 8.5-6" />
    </>
  ),
  // Un bâtiment d'école avec son drapeau
  ecole: (
    <>
      <path d="M3 21h18" />
      <path d="M5 21v-10l7-4 7 4v10" />
      <path d="M10 21v-5h4v5" />
      <path d="M12 7V2.5l3.5 1.2L12 5" />
    </>
  ),
  // Une loupe
  recherche: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M20 20l-4.8-4.8" />
    </>
  ),
  // Trois points
  autre: (
    <>
      <circle cx="6" cy="12" r="1.2" fill="currentColor" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
      <circle cx="18" cy="12" r="1.2" fill="currentColor" />
    </>
  ),
}

/** Niveau d'expérience : trois barres, autant de pleines que de niveau. */
const EXPERIENCE_LEVELS: Record<string, number> = { jamais: 0, un_peu: 1, bases: 2, regulier: 3 }

function experienceBars(level: number) {
  const bars = []
  for (let index = 0; index < 3; index++) {
    const height = 6 + index * 5
    const filled = index < level
    let fill = 'none'
    if (filled) {
      fill = 'currentColor'
    }
    bars.push(
      <rect
        key={index}
        data-filled={filled}
        x={4 + index * 6}
        y={20 - height}
        width="4"
        height={height}
        rx="1"
        fill={fill}
      />
    )
  }
  return bars
}

/** Horloge : le secteur coloré couvre le temps choisi (5 min = un douzième du tour). */
export function clockSector(minutes: number): string {
  const angle = (minutes / 60) * 2 * Math.PI
  const x = 12 + 6.5 * Math.sin(angle)
  const y = 12 - 6.5 * Math.cos(angle)
  let large = 0
  if (minutes > 30) {
    large = 1
  }
  return `M12 12V5.5A6.5 6.5 0 ${large} 1 ${x.toFixed(2)} ${y.toFixed(2)}z`
}

function clock(minutes: number) {
  return (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d={clockSector(minutes)} fill="currentColor" strokeWidth={1} />
    </>
  )
}

/** Dessin d'une réponse, ou null si la réponse est inconnue (nouvelle valeur de l'API). */
function drawing(question: string, choice: string | number): ReactNode {
  const key = String(choice)
  if (question === 'goal') {
    return GOALS[key] ?? null
  }
  if (question === 'source') {
    return SOURCES[key] ?? null
  }
  if (question === 'experience') {
    const level = EXPERIENCE_LEVELS[key]
    if (level === undefined) {
      return null
    }
    return experienceBars(level)
  }
  if (question === 'dailyMinutes' && typeof choice === 'number' && choice > 0 && choice < 60) {
    return clock(choice)
  }
  return null
}

/** Icône d'une réponse de l'onboarding ; rien pour une réponse inconnue. */
export function OnboardingIcon({
  question,
  choice,
  className = 'size-6 shrink-0',
}: {
  question: string
  choice: string | number
  className?: string
}) {
  const content = drawing(question, choice)
  if (content === null) {
    return null
  }
  return (
    <span data-testid={`onboarding-icon-${question}-${choice}`} className="contents">
      <Icon className={className}>{content}</Icon>
    </span>
  )
}
