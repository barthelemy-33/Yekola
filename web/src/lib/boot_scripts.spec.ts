import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { DARK_QUERY } from './theme.ts'
import { setMedia } from '../test/media.ts'

/**
 * Teste les vrais scripts écrits dans index.html (ceux qui tournent avant React).
 */
const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8')
const page = new DOMParser().parseFromString(html, 'text/html')

function scriptCode(id: string): string {
  const code = page.getElementById(id)?.textContent
  if (!code) {
    throw new Error(`Script #${id} introuvable dans index.html`)
  }
  return code
}

function run(id: string) {
  new Function(scriptCode(id))()
}

function setBrowserLanguages(languages: string[]) {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages)
}

describe('script de thème (#theme-boot)', () => {
  let meta: HTMLMetaElement

  beforeEach(() => {
    meta = document.createElement('meta')
    meta.name = 'theme-color'
    document.head.append(meta)
  })

  afterEach(() => {
    meta.remove()
  })

  test('rien de gardé, téléphone clair : clair', () => {
    run('theme-boot')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(meta.content).toBe('#F4F8FC')
  })

  test('rien de gardé, téléphone sombre : sombre', () => {
    setMedia(DARK_QUERY, true)
    run('theme-boot')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(meta.content).toBe('#0B1D2E')
  })

  test('choix « clair » gardé : clair même si le téléphone est sombre', () => {
    setMedia(DARK_QUERY, true)
    localStorage.setItem('yekola-theme', 'light')
    run('theme-boot')
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  test('choix « sombre » gardé : sombre même si le téléphone est clair', () => {
    localStorage.setItem('yekola-theme', 'dark')
    run('theme-boot')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  test('stockage inaccessible : pas de plantage, suit le téléphone', () => {
    setMedia(DARK_QUERY, true)
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError')
    })
    run('theme-boot')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})

describe('écran de démarrage (#splash-boot)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    const splash = page.getElementById('splash')
    document.body.innerHTML = ''
    if (splash) {
      document.body.append(document.importNode(splash, true))
    }
  })

  afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  function slowText() {
    return document.getElementById('splash-slow')?.textContent
  }

  test('contient le Y et le point jaune, animables séparément', () => {
    expect(document.querySelector('#splash .splash-y')).not.toBeNull()
    expect(document.querySelector('#splash .splash-dot')?.getAttribute('fill')).toBe('#FFC72C')
  })

  test('après 8 secondes : « Connexion lente » en français', () => {
    setBrowserLanguages(['fr-CD'])
    run('splash-boot')

    vi.advanceTimersByTime(7900)
    expect(slowText()).toBe('')
    vi.advanceTimersByTime(200)
    expect(slowText()).toBe('Connexion lente… on continue')
  })

  test('navigateur en anglais : message en anglais', () => {
    setBrowserLanguages(['en-US', 'fr'])
    run('splash-boot')
    vi.advanceTimersByTime(8000)
    expect(slowText()).toBe('Slow connection… still loading')
    expect(document.getElementById('splash')?.getAttribute('aria-label')).toBe('Loading Yekola')
  })

  test('langue inconnue : français ; langue gardée : prioritaire', () => {
    setBrowserLanguages(['ln-CD'])
    localStorage.setItem('yekola-lang', 'en')
    run('splash-boot')
    vi.advanceTimersByTime(8000)
    expect(slowText()).toBe('Slow connection… still loading')
  })

  test('app prête avant 8 secondes : pas de message', () => {
    setBrowserLanguages(['fr'])
    run('splash-boot')
    vi.advanceTimersByTime(3000)
    document.getElementById('splash')?.classList.add('splash-out')
    vi.advanceTimersByTime(6000)
    expect(slowText()).toBe('')
  })
})

describe('index.html', () => {
  test('mouvement réduit : les animations du démarrage sont coupées', () => {
    const css = page.querySelector('style')?.textContent ?? ''
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce[\s\S]*splash-dot[\s\S]*animation:\s*none/)
  })
})
