import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { installMatchMedia, resetMedia } from './media.ts'
import { resetCsrfToken } from '../lib/api.ts'

installMatchMedia()

beforeEach(() => {
  localStorage.clear()
  resetMedia()
  resetCsrfToken()
  document.documentElement.removeAttribute('data-theme')
  // Navigateur en français par défaut (jsdom est en anglais).
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['fr-FR'])
})

afterEach(() => {
  cleanup()
})
