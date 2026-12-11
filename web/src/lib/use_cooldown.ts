import { useEffect, useState } from 'react'

/**
 * Compte à rebours (en secondes), par exemple avant de pouvoir renvoyer un code.
 * start(n) le relance ; remaining vaut 0 quand c'est fini.
 */
export function useCooldown(initial = 0) {
  const [remaining, setRemaining] = useState(initial)

  useEffect(() => {
    if (remaining <= 0) {
      return
    }
    const timer = window.setTimeout(() => setRemaining(remaining - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [remaining])

  return { remaining, start: setRemaining }
}
