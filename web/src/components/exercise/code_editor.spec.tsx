import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest'
import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { createRef } from 'react'
import { EditorView } from '@codemirror/view'
import { renderWithProviders } from '../../test/render.tsx'
import { setMedia } from '../../test/media.ts'
import CodeEditor, { straighten, type EditorHandle } from './code_editor.tsx'

// jsdom ne mesure rien : CodeMirror demande des rectangles vides.
beforeAll(() => {
  const empty = () => ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] })
  Range.prototype.getClientRects = empty as unknown as () => DOMRectList
  Range.prototype.getBoundingClientRect = () => new DOMRect()
})

function renderEditor(initialCode = '', onChange = vi.fn()) {
  const handle = createRef<EditorHandle>()
  renderWithProviders(
    <CodeEditor
      initialCode={initialCode}
      language="html"
      label="Ton code HTML"
      onChange={onChange}
      handle={handle}
    />
  )
  const content = screen.getByRole('textbox', { name: 'Ton code HTML' })
  const view = EditorView.findFromDOM(content)
  if (!view) {
    throw new Error('Éditeur introuvable')
  }
  return { content, view, handle, onChange }
}

/** Ce que le clavier du téléphone envoie quand l'élève tape ou colle. */
function input(view: EditorView, text: string, userEvent = 'input.type') {
  const { from, to } = view.state.selection.main
  view.dispatch({
    changes: { from, to, insert: text },
    userEvent,
    selection: { anchor: from + text.length },
  })
}

describe('éditeur : clavier du téléphone', () => {
  test('ni autocorrection, ni majuscule automatique, ni correcteur', () => {
    const { content } = renderEditor()
    expect(content).toHaveAttribute('autocorrect', 'off')
    expect(content).toHaveAttribute('autocapitalize', 'off')
    expect(content).toHaveAttribute('autocomplete', 'off')
    expect(content).toHaveAttribute('spellcheck', 'false')
    expect(content).toHaveAttribute('writingsuggestions', 'false')
    expect(content).toHaveAttribute('data-gramm', 'false')
  })

  test('guillemets courbes tapés ou collés → guillemets droits', () => {
    const { view, onChange } = renderEditor()
    input(view, '<a href=“page.html”>')
    expect(view.state.doc.toString()).toBe('<a href="page.html">')
    input(view, 'l‘a’', 'input.paste')
    expect(view.state.doc.toString()).toBe('<a href="page.html">l\'a\'')
    // Le curseur reste à la fin de ce qui vient d'être écrit
    expect(view.state.selection.main.head).toBe(view.state.doc.length)
    expect(onChange).toHaveBeenLastCalledWith('<a href="page.html">l\'a\'')
  })

  test('clavier français : « tapé seul devient " ; un texte collé garde ses « »', () => {
    const { view } = renderEditor()
    input(view, '« ')
    expect(view.state.doc.toString()).toBe('"')
    input(view, ' »')
    expect(view.state.doc.toString()).toBe('""')
    input(view, ' « Bonjour »', 'input.paste')
    expect(view.state.doc.toString()).toBe('"" « Bonjour »')
  })

  test('le code de départ et « Recommencer » ne sont pas touchés (pas une saisie)', () => {
    const { view, handle } = renderEditor('<p>Je m’appelle Awa</p>')
    expect(view.state.doc.toString()).toBe('<p>Je m’appelle Awa</p>')
    act(() => handle.current?.setCode('<p>C’est “moi”</p>'))
    expect(view.state.doc.toString()).toBe('<p>C’est “moi”</p>')
  })

  test('straighten : les cas du filtre', () => {
    expect(straighten('“x” ‘y’ „z‟ ′ ″', false)).toBe('"x" \'y\' "z" \' "')
    expect(straighten('«', true)).toBe('"')
    expect(straighten('«', false)).toBe('«')
    expect(straighten('« a »', true)).toBe('« a »')
  })
})

describe('éditeur : barre de symboles', () => {
  afterEach(() => {
    Reflect.deleteProperty(window, 'visualViewport')
  })

  test('un symbole s’insère au curseur, l’éditeur garde le focus', () => {
    const { view } = renderEditor('ab')
    act(() => view.dispatch({ selection: { anchor: 1 } }))
    for (const symbol of ['<', '/', '"', '=']) {
      const button = screen.getByRole('button', { name: `Insérer ${symbol}` })
      // Toucher un symbole ne retire pas le focus de l'éditeur (le clavier reste ouvert)
      expect(fireEvent.pointerDown(button)).toBe(false)
      fireEvent.click(button)
    }
    expect(view.state.doc.toString()).toBe('a</"=b')
    expect(view.hasFocus).toBe(true)
    const bar = screen.getByRole('toolbar', { name: 'Symboles' })
    expect(bar.querySelectorAll('button')).toHaveLength(10)
  })

  test('téléphone, clavier ouvert : collée juste au-dessus du clavier', async () => {
    // Écran tactile ; le clavier cache 300 px du bas (zone visible réduite)
    setMedia('(pointer: coarse)', true)
    const viewport = Object.assign(new EventTarget(), { height: 500, offsetTop: 0 })
    Object.defineProperty(window, 'visualViewport', { value: viewport, configurable: true })
    Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true })

    const { view } = renderEditor('<p></p>')
    const bar = screen.getByTestId('symbol-bar')
    expect(bar).toHaveAttribute('data-docked', 'false')

    act(() => view.focus())
    await waitFor(() => expect(bar).toHaveAttribute('data-docked', 'true'))
    expect(bar).toHaveClass('fixed')
    expect(bar.style.bottom).toBe('300px')

    // Le clavier se ferme : la barre redescend en bas de l'écran
    act(() => {
      viewport.height = 800
      viewport.dispatchEvent(new Event('resize'))
    })
    await waitFor(() => expect(bar.style.bottom).toBe('0px'))
  })

  test('ordinateur (souris) : la barre reste sous l’éditeur', async () => {
    const { view } = renderEditor('<p></p>')
    act(() => view.focus())
    await waitFor(() => expect(view.hasFocus).toBe(true))
    expect(screen.getByTestId('symbol-bar')).toHaveAttribute('data-docked', 'false')
  })
})
