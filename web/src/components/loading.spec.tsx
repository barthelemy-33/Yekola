import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { act, screen } from '@testing-library/react'
import { renderWithProviders } from '../test/render.tsx'
import { Button } from './button.tsx'
import { NoConnection } from './no_connection.tsx'
import { SkeletonCard, SkeletonText } from './skeleton.tsx'
import { TopProgress, TOP_PROGRESS_DONE_MS } from './top_progress.tsx'

describe('Button', () => {
  test('au repos : actif, sans cercle', () => {
    const onClick = vi.fn()
    renderWithProviders(<Button onClick={onClick}>Envoyer</Button>)
    const button = screen.getByRole('button', { name: 'Envoyer' })
    expect(button).toBeEnabled()
    expect(button).toHaveAttribute('aria-busy', 'false')
    expect(screen.queryByTestId('spinner')).toBeNull()
    act(() => button.click())
    expect(onClick).toHaveBeenCalledOnce()
  })

  test("pendant l'envoi : cercle qui tourne, désactivé, clic ignoré", () => {
    const onClick = vi.fn()
    renderWithProviders(
      <Button loading onClick={onClick}>
        Envoyer
      </Button>
    )
    const button = screen.getByRole('button', { name: 'Envoyer' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByTestId('spinner')).toHaveClass('spinner')
    act(() => button.click())
    expect(onClick).not.toHaveBeenCalled()
  })

  test('type="button" par défaut (pas d\'envoi de formulaire par erreur)', () => {
    renderWithProviders(<Button>Ok</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })
})

describe('squelettes', () => {
  test("lignes cachées aux lecteurs d'écran, la dernière plus courte", () => {
    renderWithProviders(<SkeletonText lines={3} />)
    const lines = screen.getAllByTestId('skeleton')
    expect(lines).toHaveLength(3)
    for (const line of lines) {
      expect(line).toHaveAttribute('aria-hidden', 'true')
      expect(line).toHaveClass('skeleton')
    }
    expect(lines[2]).toHaveClass('w-2/3')
    expect(lines[0]).toHaveClass('w-full')
  })

  test('la carte annonce le chargement', () => {
    renderWithProviders(<SkeletonCard label="Chargement…" />)
    const status = screen.getByRole('status')
    expect(status).toHaveAttribute('aria-busy', 'true')
    expect(status).toHaveTextContent('Chargement…')
  })
})

describe('TopProgress', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  test('cachée au repos, visible pendant le chargement, puis remplie et retirée', () => {
    vi.useFakeTimers()
    const { rerender } = renderWithProviders(<TopProgress active={false} />)
    expect(screen.queryByRole('progressbar')).toBeNull()

    rerender(<TopProgress active />)
    const bar = screen.getByRole('progressbar', { name: 'Chargement de la page' })
    expect(bar).not.toHaveClass('top-progress-done')

    rerender(<TopProgress active={false} />)
    expect(screen.getByRole('progressbar')).toHaveClass('top-progress-done')

    act(() => {
      vi.advanceTimersByTime(TOP_PROGRESS_DONE_MS)
    })
    expect(screen.queryByRole('progressbar')).toBeNull()
  })

  test('nouveau chargement pendant la fin : reste visible et repart', () => {
    vi.useFakeTimers()
    const { rerender } = renderWithProviders(<TopProgress active />)
    rerender(<TopProgress active={false} />)
    rerender(<TopProgress active />)
    expect(screen.getByRole('progressbar')).not.toHaveClass('top-progress-done')
    act(() => {
      vi.advanceTimersByTime(TOP_PROGRESS_DONE_MS * 2)
    })
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })
})

describe('NoConnection', () => {
  test("« Pas de connexion » + Réessayer, qui tourne jusqu'à la fin de la nouvelle tentative", async () => {
    let finish = () => {}
    const onRetry = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve
        })
    )
    renderWithProviders(<NoConnection onRetry={onRetry} />)

    expect(screen.getByRole('alert')).toHaveTextContent('Pas de connexion')
    const button = screen.getByRole('button', { name: 'Réessayer' })

    act(() => button.click())
    expect(onRetry).toHaveBeenCalledOnce()
    expect(button).toBeDisabled()
    expect(screen.getByTestId('spinner')).toBeInTheDocument()

    await act(async () => finish())
    expect(button).toBeEnabled()
    expect(screen.queryByTestId('spinner')).toBeNull()
  })

  test('tentative ratée : le bouton redevient utilisable', async () => {
    const onRetry = vi.fn(async () => {
      throw new Error('toujours pas de réseau')
    })
    renderWithProviders(<NoConnection onRetry={onRetry} />)
    const button = screen.getByRole('button', { name: 'Réessayer' })

    await act(async () => button.click())

    expect(onRetry).toHaveBeenCalledOnce()
    expect(button).toBeEnabled()
  })
})

describe('CSS des animations', () => {
  test('mouvement réduit : toutes les animations et transitions coupées', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8')
    const block = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(block).toMatch(/animation:\s*none !important/)
    expect(block).toMatch(/transition:\s*none !important/)
  })
})
