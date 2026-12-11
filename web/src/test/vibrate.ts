import { vi } from 'vitest'

/** Téléphone Android : navigator.vibrate existe (jsdom ne l'a pas, comme l'iPhone). */
export function fakeVibrate() {
  const spy = vi.fn<(pattern: number[]) => boolean>(() => true)
  Object.defineProperty(navigator, 'vibrate', { value: spy, configurable: true })
  return spy
}

/** Retour à un navigateur sans vibration. */
export function removeVibrate() {
  Reflect.deleteProperty(navigator, 'vibrate')
}
