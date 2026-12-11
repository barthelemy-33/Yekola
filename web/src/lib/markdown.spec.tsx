import { describe, expect, test } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Markdown } from './markdown.tsx'

function html(text: string) {
  return renderToStaticMarkup(<Markdown text={text} />)
}

const CODE = '<code class="inline-code">'

describe('Markdown des cours', () => {
  test('gras, italique et code', () => {
    expect(html('un **navigateur** et du *HyperText*')).toBe(
      'un <strong>navigateur</strong> et du <em>HyperText</em>'
    )
    expect(html('la balise `<h1>` ouvre')).toBe(`la balise ${CODE}&lt;h1&gt;</code> ouvre`)
  })

  test('le code reste brut : pas de mise en forme, les blancs ___ et * restent', () => {
    expect(html('`<___>Classe</___>`')).toBe(`${CODE}&lt;___&gt;Classe&lt;/___&gt;</code>`)
    expect(html('`* { margin: 0 }` et `a * b`')).toBe(
      `${CODE}* { margin: 0 }</code> et ${CODE}a * b</code>`
    )
    expect(html('`**pas gras**`')).toBe(`${CODE}**pas gras**</code>`)
  })

  test('une étoile suivie d’une espace n’ouvre pas d’italique (calcul)', () => {
    expect(html('2 * 3 * 4')).toBe('2 * 3 * 4')
  })

  test('gras avec du code dedans, italique avec du gras dedans', () => {
    expect(html('**la balise `<p>`**')).toBe(`<strong>la balise ${CODE}&lt;p&gt;</code></strong>`)
    expect(html('*un **mot** clé*')).toBe('<em>un <strong>mot</strong> clé</em>')
    expect(html('**un *mot* clé**')).toBe('<strong>un <em>mot</em> clé</strong>')
  })

  test('le code peut contenir le marqueur qui ferme le gras', () => {
    expect(html('**voir `a**b` ici**')).toBe(`<strong>voir ${CODE}a**b</code> ici</strong>`)
  })

  test('du HTML écrit dans un texte est affiché, jamais interprété', () => {
    expect(html('<img src=x onerror=alert(1)> <b>gras</b>')).toBe(
      '&lt;img src=x onerror=alert(1)&gt; &lt;b&gt;gras&lt;/b&gt;'
    )
  })

  test('marqueurs sans fermeture : affichés tels quels', () => {
    expect(html('2 * 3 = 6')).toBe('2 * 3 = 6')
    expect(html('**pas fermé')).toBe('**pas fermé')
    expect(html('un ` seul')).toBe('un ` seul')
    expect(html('``')).toBe('``')
    expect(html('****')).toBe('****')
    expect(html('*pas fermé `a*b`')).toBe(`*pas fermé ${CODE}a*b</code>`)
  })

  test('texte simple inchangé', () => {
    expect(html('Bonjour Kinshasa !')).toBe('Bonjour Kinshasa !')
    expect(html('')).toBe('')
  })
})
