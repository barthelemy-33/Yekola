import type { ReactNode } from 'react'
import { Icon } from '../icons.tsx'
import type { AvatarLayer } from '../../lib/avatar.ts'

/**
 * Icônes des onglets du créateur (traits de 2, style des icônes de l'app,
 * docs/design.md, section 8).
 */
const ICONS: Partial<Record<AvatarLayer, ReactNode>> = {
  // Peau : une goutte de couleur
  skin: <path d="M12 3c3.5 4.2 6 7.3 6 10.5a6 6 0 0 1-12 0C6 10.3 8.5 7.2 12 3Z" />,
  // Coiffure : un visage dans un nuage de boucles (afro)
  hair: (
    <>
      <path d="M7 17.5A5 5 0 0 1 4.6 9.3a4.5 4.5 0 0 1 5-5.1 4.5 4.5 0 0 1 4.8 0 4.5 4.5 0 0 1 5 5.1 5 5 0 0 1-2.4 8.2" />
      <ellipse cx="12" cy="14.5" rx="3.6" ry="4.5" />
    </>
  ),
  // Yeux
  eyes: (
    <>
      <ellipse cx="8" cy="12" rx="3" ry="4" />
      <ellipse cx="16" cy="12" rx="3" ry="4" />
      <circle cx="8.5" cy="13" r="1" fill="currentColor" />
      <circle cx="16.5" cy="13" r="1" fill="currentColor" />
    </>
  ),
  // Lunettes
  glasses: (
    <>
      <circle cx="7" cy="13" r="3.5" />
      <circle cx="17" cy="13" r="3.5" />
      <path d="M10.5 12.5c1-1 2-1 3 0M3.5 12 2.5 9M20.5 12l1-3" />
    </>
  ),
  // Vêtement : un haut à manches courtes
  clothes: <path d="M8.5 4 4 6.5l1.8 4L8 9.6V20h8V9.6l2.2.9 1.8-4L15.5 4a3.5 3.5 0 0 1-7 0Z" />,
  // Fond : un tableau avec un soleil et une colline
  background: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
      <circle cx="15.5" cy="9.5" r="1.8" />
      <path d="m4 17.5 5-5 4.5 4.5 2-2 4.5 4.5" />
    </>
  ),
}

export function LayerIcon({ layer, className }: { layer: AvatarLayer; className?: string }) {
  return <Icon className={className}>{ICONS[layer]}</Icon>
}
