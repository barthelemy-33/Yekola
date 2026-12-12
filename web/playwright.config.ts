import { defineConfig } from '@playwright/test'

/**
 * Tests de bout en bout (à part de `npm test`) : `npm run test:e2e`.
 * - API sur le port 3334, base yekola_e2e (remise à zéro à chaque lancement) ;
 * - front sur le port 5174, dont le proxy /api vise cette API ;
 * - Chrome installé sur la machine (pas de navigateur à télécharger) ;
 * - Mailpit doit tourner (SMTP 1025, lecture des codes sur 8025).
 */
const WEB_PORT = 5174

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
  ],
})
