/**
 * Faux matchMedia pour les tests (jsdom n'en a pas).
 * setMedia() change le réglage « du téléphone » et prévient les écouteurs.
 */
type Listener = (event: MediaQueryListEvent) => void

const state: Record<string, boolean> = {}
const listeners: Record<string, Listener[]> = {}

export function setMedia(query: string, matches: boolean) {
  state[query] = matches
  const list = listeners[query] ?? []
  for (const listener of list) {
    listener({ matches, media: query } as MediaQueryListEvent)
  }
}

export function resetMedia() {
  for (const key of Object.keys(state)) {
    delete state[key]
  }
  for (const key of Object.keys(listeners)) {
    delete listeners[key]
  }
}

export function installMatchMedia() {
  window.matchMedia = (query: string) =>
    ({
      media: query,
      get matches() {
        return state[query] === true
      },
      addEventListener: (_type: string, listener: Listener) => {
        const list = listeners[query] ?? []
        list.push(listener)
        listeners[query] = list
      },
      removeEventListener: (_type: string, listener: Listener) => {
        const list = listeners[query] ?? []
        listeners[query] = list.filter((item) => item !== listener)
      },
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as unknown as MediaQueryList
}
