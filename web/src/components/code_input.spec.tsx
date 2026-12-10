import { useState } from 'react'
import { describe, expect, test, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '../test/render.tsx'
import { CodeInput } from './code_input.tsx'

function Harness({ onComplete }: { onComplete?: (code: string) => void }) {
  const [value, setValue] = useState('')
  return (
    <>
      <CodeInput value={value} onChange={setValue} onComplete={onComplete} />
      <output data-testid="value">{value}</output>
    </>
  )
}

function box(n: number) {
  return screen.getByLabelText(`Chiffre ${n} sur 6`)
}

describe('CodeInput', () => {
  test('6 cases, clavier numérique, remplissage auto du code sur la première', () => {
    renderWithProviders(<Harness />)
    for (let n = 1; n <= 6; n++) {
      expect(box(n)).toHaveAttribute('inputmode', 'numeric')
    }
    expect(box(1)).toHaveAttribute('autocomplete', 'one-time-code')
    expect(box(2)).toHaveAttribute('autocomplete', 'off')
  })

  test("taper avance d'une case ; les lettres sont ignorées", async () => {
    renderWithProviders(<Harness />)
    const user = userEvent.setup()
    await user.click(box(1))
    await user.keyboard('1a2')
    expect(screen.getByTestId('value')).toHaveTextContent('12')
    expect(box(3)).toHaveFocus()
  })

  test('coller le code entier remplit les 6 cases et prévient', async () => {
    const onComplete = vi.fn()
    renderWithProviders(<Harness onComplete={onComplete} />)
    const user = userEvent.setup()
    await user.click(box(1))
    await user.paste('12 34-56')
    expect(screen.getByTestId('value')).toHaveTextContent('123456')
    expect(box(6)).toHaveValue('6')
    expect(onComplete).toHaveBeenCalledWith('123456')
  })

  test('remplissage automatique (tout le code dans la 1re case) : réparti', async () => {
    const onComplete = vi.fn()
    renderWithProviders(<Harness onComplete={onComplete} />)
    const user = userEvent.setup()
    await user.click(box(1))
    await user.keyboard('987654')
    expect(onComplete).toHaveBeenCalledWith('987654')
  })

  test("retour arrière : efface et revient à la case d'avant", async () => {
    renderWithProviders(<Harness />)
    const user = userEvent.setup()
    await user.click(box(1))
    await user.keyboard('123')
    await user.keyboard('{Backspace}')
    expect(screen.getByTestId('value')).toHaveTextContent('12')
    expect(box(3)).toHaveFocus()
    await user.keyboard('{Backspace}')
    expect(screen.getByTestId('value')).toHaveTextContent(/^1$/)
    expect(box(2)).toHaveFocus()
  })
})
