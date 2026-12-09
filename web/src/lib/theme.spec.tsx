import { describe, expect, test } from 'vitest'
import { act, screen } from '@testing-library/react'
import { readThemeChoice, resolveTheme, DARK_QUERY } from './theme.ts'
import { useTheme } from './theme_context.tsx'
import { renderWithProviders } from '../test/render.tsx'
import { setMedia } from '../test/media.ts'

function themeMeta() {
  return document.querySelector('meta[name="theme-color"]')?.getAttribute('content')
}

function Probe() {
  const { theme, choice, setChoice } = useTheme()
  return (
    <div>
      <p data-testid="probe" data-theme={theme} data-choice={choice} />
      <button type="button" onClick={() => setChoice('dark')}>
        sombre
      </button>
      <button type="button" onClick={() => setChoice('auto')}>
        auto
      </button>
    </div>
  )
}

describe('thème', () => {
  test('résolution du choix', () => {
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
    expect(resolveTheme('auto', true)).toBe('dark')
    expect(resolveTheme('auto', false)).toBe('light')
  })

  test('choix gardé lu, valeur inconnue : automatique', () => {
    expect(readThemeChoice()).toBe('auto')
    localStorage.setItem('yekola-theme', 'dark')
    expect(readThemeChoice()).toBe('dark')
    localStorage.setItem('yekola-theme', 'violet')
    expect(readThemeChoice()).toBe('auto')
  })

  test('automatique : suit le téléphone en direct (data-theme et theme-color)', () => {
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    document.head.append(meta)
    renderWithProviders(<Probe />)
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(themeMeta()).toBe('#F4F8FC')

    act(() => setMedia(DARK_QUERY, true))

    expect(screen.getByTestId('probe')).toHaveAttribute('data-theme', 'dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(themeMeta()).toBe('#0B1D2E')
    meta.remove()
  })

  test('choix sombre : gardé, et ne suit plus le téléphone', () => {
    renderWithProviders(<Probe />)

    act(() => screen.getByRole('button', { name: 'sombre' }).click())
    expect(localStorage.getItem('yekola-theme')).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')

    act(() => setMedia(DARK_QUERY, false))
    expect(document.documentElement.dataset.theme).toBe('dark')

    act(() => screen.getByRole('button', { name: 'auto' }).click())
    expect(localStorage.getItem('yekola-theme')).toBe('auto')
    expect(document.documentElement.dataset.theme).toBe('light')
  })
})
