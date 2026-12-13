import { useEffect, useState } from 'react'

export interface KeyboardInset {
  /** Pixels cachés en bas de l'écran par le clavier du téléphone (0 s'il est fermé). */
  inset: number
  /** Écran tactile (doigt) : la barre de symboles se colle au clavier. */
  touch: boolean
}

/**
 * Place prise par le clavier du téléphone. Le clavier réduit la zone visible
 * (visualViewport) sans changer la page : ce qui est collé en bas de la page
 * passerait dessous. `inset` dit de combien remonter.
 */
export function keyboardInset(): number {
  const viewport = window.visualViewport
  if (!viewport) {
    return 0
  }
  const hidden = window.innerHeight - viewport.height - viewport.offsetTop
  if (hidden < 1) {
    return 0
  }
  return Math.round(hidden)
}

function isTouch(): boolean {
  if (typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(pointer: coarse)').matches
}

export function useKeyboardInset(): KeyboardInset {
  const [state, setState] = useState<KeyboardInset>(() => ({
    inset: keyboardInset(),
    touch: isTouch(),
  }))

  useEffect(() => {
    const viewport = window.visualViewport
    function update() {
      setState({ inset: keyboardInset(), touch: isTouch() })
    }
    update()
    window.addEventListener('resize', update)
    if (viewport) {
      viewport.addEventListener('resize', update)
      viewport.addEventListener('scroll', update)
    }
    return () => {
      window.removeEventListener('resize', update)
      if (viewport) {
        viewport.removeEventListener('resize', update)
        viewport.removeEventListener('scroll', update)
      }
    }
  }, [])

  return state
}
