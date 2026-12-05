import { test } from '@japa/runner'
import { runCssChecks } from '#services/exercises/css_checker'
import type { CssCheck } from '#types/content'

const RED = ['red', '#ff0000', '#f00']

test.group('Exercices | vérifications CSS', () => {
  test('css_rule_exists, sélecteurs normalisés et groupés', ({ assert }) => {
    const code = `
      h1, H2 { color: red }
      nav   >  a { color: blue }
      @media (max-width: 600px) { footer { display: none } }
    `
    assert.deepEqual(
      runCssChecks(code, [
        { label: '', kind: 'css_rule_exists', selector: 'h1' },
        { label: '', kind: 'css_rule_exists', selector: 'h2' },
        { label: '', kind: 'css_rule_exists', selector: 'nav > a' },
        { label: '', kind: 'css_rule_exists', selector: 'footer' },
        { label: '', kind: 'css_rule_exists', selector: 'p' },
      ]),
      [true, true, true, true, false]
    )
  })

  test('css_property : valeurs acceptées, casse et !important ignorés', ({ assert }) => {
    const code = `
      h1 { COLOR: #FF0000 !important }
      p { color: green; font-family: Arial ,  sans-serif }
      a { text-decoration: none }
    `
    assert.deepEqual(
      runCssChecks(code, [
        { label: '', kind: 'css_property', selector: 'h1', property: 'color', values: RED },
        { label: '', kind: 'css_property', selector: 'p', property: 'color', values: RED },
        {
          label: '',
          kind: 'css_property',
          selector: 'p',
          property: 'font-family',
          values: ['arial, sans-serif'],
        },
        { label: '', kind: 'css_property', selector: 'a', property: 'text-decoration' },
        { label: '', kind: 'css_property', selector: 'a', property: 'color' },
      ]),
      [true, false, true, true, false]
    )
  })

  test('la dernière déclaration compte', ({ assert }) => {
    const code = 'h1 { color: red } h1 { color: blue }'
    const checks: CssCheck[] = [
      { label: '', kind: 'css_property', selector: 'h1', property: 'color', values: RED },
      { label: '', kind: 'css_property', selector: 'h1', property: 'color', values: ['blue'] },
    ]
    assert.deepEqual(runCssChecks(code, checks), [false, true])
  })

  test('CSS mal formé : analysé sans erreur', ({ assert }) => {
    const code = 'h1 { color: red; ;; } }}} p { color: '
    assert.deepEqual(
      runCssChecks(code, [
        { label: '', kind: 'css_property', selector: 'h1', property: 'color', values: RED },
      ]),
      [true]
    )
  })
})
