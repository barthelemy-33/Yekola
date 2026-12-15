/// <reference types="vite-plugin-pwa/client" />
import { registerSW } from 'virtual:pwa-register'
import { markUpdateReady, setUpdateChecker } from './app_status.ts'

/**
 * Enregistre le service worker (en production seulement, voir main.tsx).
 * Une nouvelle version téléchargée attend : le bandeau propose « Recharger ».
 * La présence d'une nouvelle version est vérifiée à chaque retour sur l'app.
 */
export function registerServiceWorker() {
  const updateSW = registerSW({
    onNeedRefresh() {
      markUpdateReady(() => {
        void updateSW(true)
      })
    },
    onRegisteredSW(_url, registration) {
      if (!registration) {
        return
      }
      const check = () => {
        void registration.update().catch(() => {
          // Hors ligne : on vérifiera la prochaine fois
        })
      }
      setUpdateChecker(check)
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          check()
        }
      })
    },
  })
}
