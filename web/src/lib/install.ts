import { useSyncExternalStore } from 'react'

/**
 * « Installer l'app » :
 * - Android / Chrome : le navigateur propose l'installation
 *   (beforeinstallprompt), gardée pour le bouton ;
 * - iPhone / iPad : pas de bouton possible, on explique « Partager → Sur
 *   l'écran d'accueil » ;
 * - déjà installée (ouverte en app) : rien à proposer.
 */
export type InstallState = 'installed' | 'available' | 'ios' | 'unavailable'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferred: InstallPromptEvent | null = null
let installedNow = false
const listeners = new Set<() => void>()

function notify() {
  for (const listener of listeners) {
    listener()
  }
}

/** À appeler au démarrage : l'évènement arrive tôt, une seule fois. */
export function listenForInstall() {
  window.addEventListener('beforeinstallprompt', (event) => {
    // Pas la bannière du navigateur : notre bouton, au bon moment
    event.preventDefault()
    deferred = event as InstallPromptEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    installedNow = true
    deferred = null
    notify()
  })
}

function runningAsApp(): boolean {
  const standalone = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return standalone || window.matchMedia('(display-mode: standalone)').matches
}

function isAppleMobile(): boolean {
  const agent = navigator.userAgent
  if (/iphone|ipad|ipod/i.test(agent)) {
    return true
  }
  // iPad récent : se présente comme un Mac, mais tactile
  return /macintosh/i.test(agent) && navigator.maxTouchPoints > 1
}

export function installState(): InstallState {
  if (installedNow || runningAsApp()) {
    return 'installed'
  }
  if (deferred) {
    return 'available'
  }
  if (isAppleMobile()) {
    return 'ios'
  }
  return 'unavailable'
}

/** Ouvre la fenêtre d'installation du navigateur. Vrai si l'élève accepte. */
export async function promptInstall(): Promise<boolean> {
  const event = deferred
  if (!event) {
    return false
  }
  // Un évènement ne sert qu'une fois
  deferred = null
  await event.prompt()
  const choice = await event.userChoice
  if (choice.outcome === 'accepted') {
    installedNow = true
  }
  notify()
  return choice.outcome === 'accepted'
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useInstallState(): InstallState {
  return useSyncExternalStore(subscribe, installState)
}

/** Tests : oublie l'évènement gardé. */
export function resetInstall() {
  deferred = null
  installedNow = false
  notify()
}

/** Carte « Installe Yekola » de fin de leçon : une seule fois par appareil. */
export const INSTALL_CARD_KEY = 'yekola-install-card'
