/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath } from 'node:url'

/**
 * Morceaux de l'éditeur de code (CodeMirror, lourd) : nommés « editor-… »
 * pour ne pas être téléchargés à l'installation de l'app, seulement au
 * premier exercice ouvert (voir src/sw/sw.ts).
 */
const EDITOR_MODULES =
  /node_modules\/(@codemirror|@lezer|crelt|style-mod|w3c-keyname)\/|code_editor\.tsx$/

function chunkFileNames(chunk: { moduleIds: string[] }): string {
  for (const id of chunk.moduleIds) {
    if (EDITOR_MODULES.test(id)) {
      return 'assets/editor-[name]-[hash].js'
    }
  }
  return 'assets/[name]-[hash].js'
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Service worker écrit à la main (src/sw/sw.ts), liste des fichiers injectée au build
      strategies: 'injectManifest',
      srcDir: 'src/sw',
      filename: 'sw.ts',
      // Une nouvelle version attend « Recharger » (jamais au milieu d'une leçon)
      registerType: 'prompt',
      // Enregistré par src/lib/pwa.ts
      injectRegister: false,
      // Pas de service worker en développement (pas de copies qui brouillent)
      devOptions: { enabled: false },
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png}'],
        globIgnores: ['**/editor-*.js'],
      },
      // Icônes déjà dans la liste (globPatterns) : pas de doublon
      includeManifestIcons: false,
      manifest: {
        id: '/',
        name: 'Yekola',
        short_name: 'Yekola',
        description: 'Apprends le numérique pas à pas.',
        lang: 'fr',
        start_url: '/apprendre',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F4F8FC',
        theme_color: '#F4F8FC',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: '/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  build: {
    rolldownOptions: {
      output: { chunkFileNames },
    },
  },
  server: {
    /**
     * Le navigateur ne parle qu'à Vite : /api est renvoyé vers AdonisJS.
     * Une seule origine, donc les cookies de session marchent sans CORS.
     */
    // YEKOLA_API_URL : autre API (tests e2e sur le port 3334).
    proxy: {
      '/api': {
        target: process.env.YEKOLA_API_URL ?? 'http://localhost:3333',
        changeOrigin: false,
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.spec.{ts,tsx}'],
    restoreMocks: true,
    alias: {
      // Le test du contenu lit les vrais fichiers de cours de l'api : leur
      // seule dépendance est cette aide, qui renvoie son argument tel quel.
      '#services/content/define': fileURLToPath(
        new URL('../api/app/services/content/define.ts', import.meta.url)
      ),
    },
  },
})
