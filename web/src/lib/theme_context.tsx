import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  applyTheme,
  DARK_QUERY,
  readThemeChoice,
  resolveTheme,
  storeThemeChoice,
  systemPrefersDark,
  type Theme,
  type ThemeChoice,
} from './theme.ts'

interface ThemeValue {
  /** Choix de l'élève : clair, sombre ou automatique. */
  choice: ThemeChoice
  /** Thème réellement affiché. */
  theme: Theme
  setChoice: (choice: ThemeChoice) => void
}

const ThemeContext = createContext<ThemeValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [choice, setChoiceState] = useState<ThemeChoice>(readThemeChoice)
  const [systemDark, setSystemDark] = useState<boolean>(systemPrefersDark)

  // En automatique, l'app suit le téléphone en direct.
  useEffect(() => {
    const query = window.matchMedia(DARK_QUERY)
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const theme = resolveTheme(choice, systemDark)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const setChoice = useCallback((next: ThemeChoice) => {
    storeThemeChoice(next)
    setChoiceState(next)
  }, [])

  const value = useMemo(() => ({ choice, theme, setChoice }), [choice, theme, setChoice])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext)
  if (!value) {
    throw new Error('useTheme doit être utilisé dans <ThemeProvider>')
  }
  return value
}
