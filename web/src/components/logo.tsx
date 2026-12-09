import { useTheme } from '../lib/theme_context.tsx'

/**
 * Logo Yekola (fichiers de web/public) : en couleurs en mode clair,
 * blanc en mode sombre. L'icône Y seule est la même dans les deux thèmes.
 */
export function Logo({
  variant = 'full',
  className = 'h-12',
}: {
  variant?: 'full' | 'icon'
  className?: string
}) {
  const { theme } = useTheme()
  let src = '/logo-couleurs.svg'
  if (variant === 'icon') {
    src = '/icone-y.svg'
  } else if (theme === 'dark') {
    src = '/logo-blanc.svg'
  }
  return <img src={src} alt="Yekola" className={className} />
}
