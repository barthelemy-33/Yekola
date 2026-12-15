import { useSyncExternalStore } from 'react'

/**
 * État de l'app, hors React (le client API le met à jour) :
 * - offline : les dernières données viennent d'une copie (pas de réseau),
 *   avec la date où elle a été gardée ;
 * - outdated : l'API refuse ce front, trop ancien (426 E_CLIENT_OUTDATED) ;
 * - updateReady : une nouvelle version est téléchargée et attend « Recharger ».
 */
export interface AppStatus {
  offline: { since: string | null } | null
  outdated: boolean
  updateReady: boolean
}

let status: AppStatus = { offline: null, outdated: false, updateReady: false }
const listeners = new Set<() => void>()

/** Installe la nouvelle version et recharge (donné par src/lib/pwa.ts). */
let applyUpdate: (() => void) | null = null
/** Demande au navigateur s'il existe une nouvelle version (src/lib/pwa.ts). */
let checkUpdate: (() => void) | null = null

function set(next: Partial<AppStatus>) {
  status = { ...status, ...next }
  for (const listener of listeners) {
    listener()
  }
}

export function getAppStatus(): AppStatus {
  return status
}

/** Réponse lue dans une copie : hors ligne, données du `since`. */
export function markOffline(since: string | null) {
  // Pas de date (le réseau a échoué sans copie) : on garde celle qu'on connaît
  let date = since
  if (date === null && status.offline) {
    date = status.offline.since
  }
  if (status.offline && status.offline.since === date) {
    return
  }
  set({ offline: { since: date } })
}

/** Le serveur a répondu : de nouveau en ligne. */
export function markOnline() {
  if (status.offline) {
    set({ offline: null })
  }
}

export function markOutdated() {
  if (!status.outdated) {
    set({ outdated: true })
    checkUpdate?.()
  }
}

export function markUpdateReady(apply: () => void) {
  applyUpdate = apply
  set({ updateReady: true })
}

export function setUpdateChecker(check: () => void) {
  checkUpdate = check
}

/** « Recharger » : la nouvelle version si elle est prête, sinon un simple rechargement. */
export function reloadApp() {
  if (status.updateReady && applyUpdate) {
    applyUpdate()
    return
  }
  window.location.reload()
}

/** Tests : état de départ. */
export function resetAppStatus() {
  status = { offline: null, outdated: false, updateReady: false }
  applyUpdate = null
  checkUpdate = null
  for (const listener of listeners) {
    listener()
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useAppStatus(): AppStatus {
  return useSyncExternalStore(subscribe, getAppStatus)
}
