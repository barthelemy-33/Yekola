import { test } from '@japa/runner'
import { runHtmlChecks } from '#services/exercises/html_checker'
import type { HtmlCheck } from '#types/content'

const CODE = `
  <h1>  Bonjour   YEKOLA ! </h1>
  <p class="intro">Je m'appelle Awa.</p>
  <p>Deuxième paragraphe</p>
  <a href="https://yekola.dev" target="_blank">Lien</a>
  <img src="logo.png">
  <script>throw new Error('jamais exécuté')</script>
`

function check(checks: HtmlCheck[], code = CODE) {
  return runHtmlChecks(code, checks)
}

test.group('Exercices | vérifications HTML', () => {
  test('html_element_exists', ({ assert }) => {
    assert.deepEqual(
      check([
        { label: '', kind: 'html_element_exists', selector: 'h1' },
        { label: '', kind: 'html_element_exists', selector: 'p.intro' },
        { label: '', kind: 'html_element_exists', selector: 'h2' },
      ]),
      [true, true, false]
    )
  })

  test('html_element_count : min et max', ({ assert }) => {
    assert.deepEqual(
      check([
        { label: '', kind: 'html_element_count', selector: 'p', min: 2 },
        { label: '', kind: 'html_element_count', selector: 'p', min: 3 },
        { label: '', kind: 'html_element_count', selector: 'h1', max: 1 },
        { label: '', kind: 'html_element_count', selector: 'p', min: 1, max: 1 },
      ]),
      [true, false, true, false]
    )
  })

  test('html_element_text : contient / égal, casse et espaces ignorés', ({ assert }) => {
    assert.deepEqual(
      check([
        { label: '', kind: 'html_element_text', selector: 'h1', text: 'bonjour yekola' },
        {
          label: '',
          kind: 'html_element_text',
          selector: 'h1',
          text: 'Bonjour Yekola !',
          match: 'equals',
        },
        { label: '', kind: 'html_element_text', selector: 'h1', text: 'Bonjour', match: 'equals' },
        { label: '', kind: 'html_element_text', selector: 'p', text: 'deuxième' },
        { label: '', kind: 'html_element_text', selector: 'h1', text: 'Au revoir' },
      ]),
      [true, true, false, true, false]
    )
  })

  test('html_attribute : présence et valeur', ({ assert }) => {
    assert.deepEqual(
      check([
        { label: '', kind: 'html_attribute', selector: 'img', attribute: 'src' },
        { label: '', kind: 'html_attribute', selector: 'img', attribute: 'alt' },
        { label: '', kind: 'html_attribute', selector: 'a', attribute: 'target', value: '_blank' },
        { label: '', kind: 'html_attribute', selector: 'a', attribute: 'target', value: '_self' },
        { label: '', kind: 'html_attribute', selector: 'a', attribute: 'HREF' },
      ]),
      [true, false, true, false, true]
    )
  })

  test('HTML mal formé : analysé sans erreur', ({ assert }) => {
    const results = check(
      [{ label: '', kind: 'html_element_text', selector: 'p', text: 'texte' }],
      '<div><p>texte<span></div></p><<<'
    )
    assert.deepEqual(results, [true])
  })

  test('code vide : tout échoue proprement', ({ assert }) => {
    assert.deepEqual(check([{ label: '', kind: 'html_element_exists', selector: 'h1' }], ''), [
      false,
    ])
  })
})
