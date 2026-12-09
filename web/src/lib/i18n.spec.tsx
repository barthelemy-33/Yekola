import { describe, expect, test, vi } from 'vitest'
import { act, screen } from '@testing-library/react'
import { fr } from '../i18n/fr.ts'
import { en } from '../i18n/en.ts'
import { detectLocale, translate } from './i18n.ts'
import { useI18n } from './i18n_context.tsx'
import { renderWithProviders } from '../test/render.tsx'
import { LanguageSwitch } from '../components/language_switch.tsx'
import { api } from './api.ts'

describe('choix de la langue', () => {
  test("la langue gardée sur l'appareil passe en premier", () => {
    expect(detectLocale('en', ['fr-FR'])).toBe('en')
    expect(detectLocale('fr', ['en-US'])).toBe('fr')
  })

  test('sinon, la première langue connue du navigateur', () => {
    expect(detectLocale(null, ['ln-CD', 'en-GB', 'fr'])).toBe('en')
    expect(detectLocale(null, ['FR-cd'])).toBe('fr')
  })

  test('valeur gardée inconnue : ignorée', () => {
    expect(detectLocale('ln', ['en'])).toBe('en')
  })

  test('rien de connu : français', () => {
    expect(detectLocale(null, ['ln-CD', 'sw'])).toBe('fr')
    expect(detectLocale(null, [])).toBe('fr')
  })
})

describe('traduction', () => {
  test('texte dans la bonne langue', () => {
    expect(translate('fr', 'common.retry')).toBe('Réessayer')
    expect(translate('en', 'common.retry')).toBe('Try again')
  })

  test('variables remplacées, même plusieurs fois', () => {
    expect(translate('fr', 'demo.welcome', { name: 'Mado', count: 3 })).toBe(
      'Bonjour Mado, tu as 3 leçons à faire.'
    )
  })

  test('les deux langues ont exactement les mêmes clés, sans texte vide', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(fr).sort())
    for (const text of Object.values(en)) {
      expect(text.trim()).not.toBe('')
    }
  })
})

function Probe() {
  const { t, locale } = useI18n()
  return (
    <p data-testid="probe" data-locale={locale}>
      {t('common.retry')}
    </p>
  )
}

describe('fournisseur de langue', () => {
  test("changer de langue : textes, <html lang>, choix gardé, langue de l'API", async () => {
    const fetchMock = vi.fn(async () => new Response('{}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    localStorage.setItem('yekola-lang', 'fr')
    renderWithProviders(
      <>
        <Probe />
        <LanguageSwitch />
      </>
    )
    expect(screen.getByTestId('probe')).toHaveTextContent('Réessayer')
    expect(document.documentElement.lang).toBe('fr')

    act(() => screen.getByRole('button', { name: 'English' }).click())

    expect(screen.getByTestId('probe')).toHaveTextContent('Try again')
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true')
    expect(document.documentElement.lang).toBe('en')
    expect(localStorage.getItem('yekola-lang')).toBe('en')
    await api.get('/courses')
    const init = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect((init[1].headers as Record<string, string>)['Accept-Language']).toBe('en')
  })

  test('au démarrage, reprend la langue gardée', () => {
    localStorage.setItem('yekola-lang', 'en')
    renderWithProviders(<Probe />)
    expect(screen.getByTestId('probe')).toHaveAttribute('data-locale', 'en')
    expect(document.documentElement.lang).toBe('en')
  })
})
