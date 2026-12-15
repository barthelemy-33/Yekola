/// <reference lib="webworker" />
/**
 * Service worker de Yekola (vite-plugin-pwa, stratégie injectManifest).
 *
 * - L'app (page, premier chargement, pages légères) est gardée dès
 *   l'installation ; l'éditeur de code (lourd) seulement au premier usage.
 * - L'API : le réseau d'abord, copie relue seulement sans réseau, et
 *   seulement pour la liste blanche de offline_rules.ts (des lectures).
 * - Une nouvelle version attend que l'élève choisisse « Recharger ».
 */
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { CacheFirst } from 'workbox-strategies'
import { ExpirationPlugin } from 'workbox-expiration'
import { clientsClaim } from 'workbox-core'
import { API_CACHE, isOfflineReadable, networkFirst } from '../lib/offline_rules.ts'

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: (string | { url: string; revision: string | null })[]
}

// Première installation : la page déjà ouverte est prise en main tout de
// suite (sinon rien n'est gardé avant la visite suivante). Une mise à jour,
// elle, attend toujours « Recharger » (SKIP_WAITING plus bas).
clientsClaim()
cleanupOutdatedCaches()
precacheAndRoute(self.__WB_MANIFEST)

// Toutes les pages de l'app s'ouvrent avec index.html (sauf l'API)
registerRoute(
  new NavigationRoute(createHandlerBoundToURL('/index.html'), { denylist: [/^\/api\//] })
)

// Fichiers de l'app pas gardés à l'installation (l'éditeur) : gardés au
// premier usage. Leur nom change à chaque version, une copie ne vieillit pas.
registerRoute(
  ({ url, request }) =>
    url.origin === self.location.origin &&
    request.method === 'GET' &&
    url.pathname.startsWith('/assets/'),
  new CacheFirst({
    cacheName: 'yekola-assets',
    plugins: [new ExpirationPlugin({ maxEntries: 40, maxAgeSeconds: 60 * 60 * 24 * 60 })],
  })
)

// API : lectures de la liste blanche seulement ; tout le reste va au
// serveur sans copie (le service worker ne s'en mêle pas).
registerRoute(
  ({ url, request }) =>
    url.origin === self.location.origin && isOfflineReadable(request.method, url.pathname),
  async ({ request, event }) =>
    networkFirst(request, await caches.open(API_CACHE), fetch, {
      // réseau lent : la copie est servie, la mise à jour finit en arrière-plan
      waitUntil: (promise) => event.waitUntil(promise),
    })
)

// « Recharger » dans l'app : la nouvelle version prend la main tout de suite
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    void self.skipWaiting()
  }
})
