import { describe, expect, test } from 'vitest'
import { CONSOLE_MAX_LENGTH, previewDocument, readPreviewMessage } from './preview.ts'

function cspOf(document: string) {
  const match = document.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)
  return match?.[1] ?? ''
}

describe('aperçu : document de l’iframe', () => {
  test('HTML : notre CSP d’abord (rien ne sort, aucun script), puis la page de l’élève', () => {
    const page = previewDocument('html', '<h1>Bonjour</h1><script>alert(1)</script>', null)
    expect(page.startsWith('<!DOCTYPE html><meta http-equiv="Content-Security-Policy"')).toBe(true)
    const csp = cspOf(page)
    expect(csp).toContain("default-src 'none'")
    expect(csp).not.toContain('script-src')
    expect(page.endsWith('<h1>Bonjour</h1><script>alert(1)</script>')).toBe(true)
  })

  test('CSS : le CSS de l’élève (qui ne peut pas refermer <style>) sur le HTML d’aperçu', () => {
    const page = previewDocument(
      'css',
      'h1 { color: red }</style><script>x()</script>',
      '<h1>Titre</h1>'
    )
    expect(page).toContain('<style>h1 { color: red }<\\/style><script>x()</script></style>')
    expect(page.endsWith('<h1>Titre</h1>')).toBe(true)
    expect(cspOf(page)).not.toContain('script-src')
  })

  test('JS : Worker autorisé (blob:), code de l’élève en chaîne sûre, numéro de lancement', () => {
    const page = previewDocument('js', 'console.log("</script><b>")', null, 7)
    const csp = cspOf(page)
    expect(csp).toContain("default-src 'none'")
    expect(csp).toContain('worker-src blob:')
    expect(csp).not.toContain('connect-src')
    // Un seul </script> : celui de notre page
    expect(page.match(/<\/script>/g)).toHaveLength(1)
    expect(page).toContain('\\u003c/script>\\u003cb>')
    expect(page).toContain('var run = 7;')
    expect(page).toContain('new Worker(')
  })
})

describe('aperçu : messages de l’iframe', () => {
  test('seulement ceux du lancement en cours, et de la bonne forme', () => {
    expect(readPreviewMessage({ run: 2, type: 'log', text: 'Total : 5' }, 2)).toEqual({
      type: 'log',
      text: 'Total : 5',
    })
    expect(readPreviewMessage({ run: 2, type: 'done' }, 2)).toEqual({ type: 'done' })
    expect(readPreviewMessage({ run: 1, type: 'log', text: 'ancien' }, 2)).toBeNull()
    expect(readPreviewMessage({ run: 2, type: 'log', text: 42 }, 2)).toBeNull()
    expect(readPreviewMessage({ run: 2, type: 'eval', text: 'x' }, 2)).toBeNull()
    expect(readPreviewMessage('done', 2)).toBeNull()
    expect(readPreviewMessage(null, 2)).toBeNull()
  })

  test('une ligne trop longue est coupée', () => {
    const message = readPreviewMessage({ run: 1, type: 'error', text: 'x'.repeat(10_000) }, 1)
    expect(message).toEqual({ type: 'error', text: 'x'.repeat(CONSOLE_MAX_LENGTH + 1) })
  })
})
