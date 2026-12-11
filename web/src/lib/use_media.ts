import { useCallback, useSyncExternalStore } from 'react'

/** Grand écran (3 colonnes) : docs/design.md, section 6. */
export const WIDE_QUERY = '(min-width: 1200px)'

function matches(query: string): boolean {
  if (typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia(query).matches
}

/** Vrai si la requête média correspond, suivi en direct (rotation, fenêtre redimensionnée). */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window.matchMedia !== 'function') {
        return () => {}
      }
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query]
  )
  return useSyncExternalStore(subscribe, () => matches(query))
}
