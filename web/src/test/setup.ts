import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'
import { cleanup, configure } from '@testing-library/react'
import { installMatchMedia, resetMedia } from './media.ts'
import { resetCsrfToken } from '../lib/api.ts'
import { resetEffects } from '../lib/motion.ts'
import { resetAppStatus } from '../lib/app_status.ts'

installMatchMedia()

// Appareil à Kinshasa : le fuseau envoyé à l'API (série de jours) est connu.
process.env.TZ = 'Africa/Kinshasa'

// Pages chargées à la demande : sous la charge de toute la suite, 1 s ne suffit pas toujours.
configure({ asyncUtilTimeout: 3000 })

beforeEach(() => {
  localStorage.clear()
  resetMedia()
  resetCsrfToken()
  resetEffects()
  resetAppStatus()
  document.documentElement.removeAttribute('data-theme')
  // Navigateur en français par défaut (jsdom est en anglais).
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['fr-FR'])
})

afterEach(() => {
  cleanup()
})
