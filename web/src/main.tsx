import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { I18nProvider } from './lib/i18n_context.tsx'
import { ThemeProvider } from './lib/theme_context.tsx'
import { AuthProvider } from './lib/auth_context.tsx'
import { routes } from './router.tsx'
import { applyEffects, readEffects } from './lib/motion.ts'
import { listenForInstall } from './lib/install.ts'
import './index.css'

// Réglage « Effets : réduits » posé avant le premier affichage.
applyEffects(readEffects())

// « Installer l'app » : le navigateur l'annonce tôt, une seule fois
listenForInstall()

// App installable et hors ligne : service worker en production seulement,
// chargé après la page (rien de plus au premier affichage)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void import('./lib/pwa.ts').then((pwa) => pwa.registerServiceWorker())
  })
}

const router = createBrowserRouter(routes)
const root = document.getElementById('root')

if (root) {
  createRoot(root).render(
    <StrictMode>
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider>
            <RouterProvider router={router} />
          </AuthProvider>
        </I18nProvider>
      </ThemeProvider>
    </StrictMode>
  )
}
