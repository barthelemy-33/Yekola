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
      // footer n'existe que dans un @media : sans `media`, il ne compte pas
      [true, true, true, false, false]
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

  test('media : les règles d’un @media ne comptent que pour ce @media', ({ assert }) => {
    const code = `
      main { grid-template-columns: 1fr }
      @media (min-width: 768px) {
        main { grid-template-columns: repeat(2, 1fr) }
        nav { display: flex }
      }
    `
    const checks: CssCheck[] = [
      // hors @media : la valeur pour téléphone, pas celle du @media écrit après
      {
        label: '',
        kind: 'css_property',
        selector: 'main',
        property: 'grid-template-columns',
        values: ['1fr'],
      },
      {
        label: '',
        kind: 'css_property',
        media: '(min-width: 768px)',
        selector: 'main',
        property: 'grid-template-columns',
        values: ['repeat(2, 1fr)'],
      },
      { label: '', kind: 'css_rule_exists', selector: 'nav' },
      { label: '', kind: 'css_rule_exists', media: '(min-width: 768px)', selector: 'nav' },
      // autre @media : rien
      { label: '', kind: 'css_rule_exists', media: '(min-width: 1024px)', selector: 'nav' },
      // une règle hors @media ne compte pas pour un @media
      { label: '', kind: 'css_rule_exists', media: '(min-width: 768px)', selector: 'footer' },
    ]
    assert.deepEqual(runCssChecks(code, checks), [true, true, false, true, false, false])
  })

  test('media : espaces, casse et préfixe « screen and » ignorés', ({ assert }) => {
    const check: CssCheck = {
      label: '',
      kind: 'css_property',
      media: '(min-width: 768px)',
      selector: 'main',
      property: 'display',
      values: ['grid'],
    }
    const variants = [
      '@media (min-width:768px) { main { display: grid } }',
      '@media   ( MIN-WIDTH : 768px ) { main { display: grid } }',
      '@media screen and (min-width: 768px) { main { display: grid } }',
      '@media only screen and (min-width: 768px) { main { display: grid } }',
    ]
    for (const code of variants) {
      assert.deepEqual(runCssChecks(code, [check]), [true], code)
    }
    // une autre condition ne correspond pas
    assert.deepEqual(
      runCssChecks('@media (max-width: 768px) { main { display: grid } }', [check]),
      [false]
    )
  })

  test('media : règles d’autres règles @ (@supports) jamais comptées', ({ assert }) => {
    const code = '@supports (display: grid) { main { display: grid } }'
    assert.deepEqual(
      runCssChecks(code, [
        { label: '', kind: 'css_rule_exists', selector: 'main' },
        { label: '', kind: 'css_rule_exists', media: '(display: grid)', selector: 'main' },
      ]),
      [false, false]
    )
  })
})
