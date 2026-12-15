import { defineConfig } from '@playwright/test'

/**
 * Tests de bout en bout (à part de `npm test`) : `npm run test:e2e`.
 * - API sur le port 3334, base yekola_e2e (remise à zéro à chaque lancement) ;
 * - front sur le port 5174, dont le proxy /api vise cette API ;
 * - Chrome installé sur la machine (pas de navigateur à télécharger) ;
 * - Mailpit doit tourner (SMTP 1025, lecture des codes sur 8025).
 * - Projet « pwa » : l'app CONSTRUITE (vite build + vite preview, port
 *   4174), avec son service worker (désactivé en développement).
 */
const WEB_PORT = 5174
const PWA_PORT = 4174

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  timeout: 60_000,
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    channel: 'chrome',
    locale: 'fr-FR',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'app', testIgnore: /pwa\.spec\.ts$/ },
    {
      name: 'pwa',
      testMatch: /pwa\.spec\.ts$/,
      use: { baseURL: `http://localhost:${PWA_PORT}` },
    },
  ],
  webServer: [
    {
      command: 'node e2e/start_api.mjs',
      url: 'http://localhost:3334/api/csrf-token',
      timeout: 120_000,
      reuseExistingServer: false,
    },
    {
      command: `npx vite --port ${WEB_PORT} --strictPort --bypass-lock`,
      url: `http://localhost:${WEB_PORT}`,
      env: { YEKOLA_API_URL: 'http://localhost:3334' },
      timeout: 60_000,
      reuseExistingServer: false,
    },
    {
      command: `npx vite build --outDir dist-e2e --emptyOutDir && npx vite preview --outDir dist-e2e --port ${PWA_PORT} --strictPort`,
      url: `http://localhost:${PWA_PORT}`,
      env: { YEKOLA_API_URL: 'http://localhost:3334' },
      timeout: 180_000,
      reuseExistingServer: false,
    },
  ],
})
