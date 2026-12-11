/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [react(), tailwindcss()],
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
