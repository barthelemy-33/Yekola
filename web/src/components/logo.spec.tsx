import { describe, expect, test } from 'vitest'
import { act, screen } from '@testing-library/react'
import { renderWithProviders } from '../test/render.tsx'
import { setMedia } from '../test/media.ts'
import { DARK_QUERY } from '../lib/theme.ts'
import { Logo } from './logo.tsx'

describe('Logo', () => {
  test('mode clair : logo en couleurs', () => {
    renderWithProviders(<Logo />)
    expect(screen.getByRole('img', { name: 'Yekola' })).toHaveAttribute('src', '/logo-couleurs.svg')
  })

  test('mode sombre : logo blanc, et il change en direct avec le téléphone', () => {
    renderWithProviders(<Logo />)
    act(() => setMedia(DARK_QUERY, true))
    expect(screen.getByRole('img', { name: 'Yekola' })).toHaveAttribute('src', '/logo-blanc.svg')
    act(() => setMedia(DARK_QUERY, false))
    expect(screen.getByRole('img', { name: 'Yekola' })).toHaveAttribute('src', '/logo-couleurs.svg')
  })

  test('icône Y seule : la même dans les deux thèmes', () => {
    localStorage.setItem('yekola-theme', 'dark')
    renderWithProviders(<Logo variant="icon" />)
    expect(screen.getByRole('img', { name: 'Yekola' })).toHaveAttribute('src', '/icone-y.svg')
  })
})
