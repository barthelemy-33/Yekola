import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { hideSplash, SPLASH_FADE_MS } from './splash.ts'
import { REDUCED_MOTION_QUERY } from './motion.ts'
import { setMedia } from '../test/media.ts'

describe('hideSplash', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    document.body.innerHTML = '<div id="splash"></div>'
  })

  afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  test('fondu, puis retiré à la fin du fondu', () => {
    hideSplash()
    const splash = document.getElementById('splash')
    expect(splash).toHaveClass('splash-out')

    vi.advanceTimersByTime(SPLASH_FADE_MS - 10)
    expect(document.getElementById('splash')).not.toBeNull()
    vi.advanceTimersByTime(20)
    expect(document.getElementById('splash')).toBeNull()
  })

  test('mouvement réduit : retiré tout de suite, sans fondu', () => {
    setMedia(REDUCED_MOTION_QUERY, true)
    hideSplash()
    expect(document.getElementById('splash')).toBeNull()
  })

  test('appelé deux fois ou sans écran : sans effet ni erreur', () => {
    hideSplash()
    hideSplash()
    vi.advanceTimersByTime(SPLASH_FADE_MS)
    expect(() => hideSplash()).not.toThrow()
  })
})
