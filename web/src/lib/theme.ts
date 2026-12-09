/**
 * Thème clair / sombre / automatique.
 * La même logique existe en version courte dans index.html (script #theme-boot),
 * qui l'applique avant l'affichage. Les deux sont testées.
 */
export type ThemeChoice = 'light' | 'dark' | 'auto'
export type Theme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'yekola-theme'
export const DARK_QUERY = '(prefers-color-scheme: dark)'

/** Couleur de la barre du navigateur : le fond de page de chaque palette. */
export const THEME_COLORS: Record<Theme, string> = {
  light: '#F4F8FC',
  dark: '#0B1D2E',
}

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return value === 'light' || value === 'dark' || value === 'auto'
}

export function readThemeChoice(): ThemeChoice {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    if (isThemeChoice(stored)) {
      return stored
    }
  } catch {
    // Stockage indisponible : automatique.
  }
  return 'auto'
}

export function storeThemeChoice(choice: ThemeChoice) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, choice)
  } catch {
    // Stockage indisponible : le choix vaut pour cette visite.
  }
}

export function resolveTheme(choice: ThemeChoice, systemDark: boolean): Theme {
  if (choice === 'dark') {
    return 'dark'
  }
  if (choice === 'light') {
    return 'light'
  }
  if (systemDark) {
    return 'dark'
  }
  return 'light'
}

export function systemPrefersDark(): boolean {
  return window.matchMedia(DARK_QUERY).matches
}

export function applyTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', THEME_COLORS[theme])
  }
}
