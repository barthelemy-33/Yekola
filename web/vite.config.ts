/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    /**
     * Le navigateur ne parle qu'à Vite : /api est renvoyé vers AdonisJS.
     * Une seule origine, donc les cookies de session marchent sans CORS.
     */
    proxy: {
      '/api': { target: 'http://localhost:3333', changeOrigin: false },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.spec.{ts,tsx}'],
    restoreMocks: true,
  },
})
