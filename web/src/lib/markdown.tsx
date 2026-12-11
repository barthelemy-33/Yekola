import type { ReactNode } from 'react'

/**
 * Afficheur Markdown maison pour les textes des cours.
 *
 * Les 3 cours n'utilisent que (inventaire de F4) : **gras**, *italique* et
 * `code`. Tout le reste est affiché comme du texte simple. Aucun HTML n'est
 * jamais injecté : on construit des éléments React, donc une balise écrite
 * dans un texte (« <h1> ») s'affiche telle quelle, sans être interprétée.
 *
 * Règles :
 * - `code` : tout ce qui est entre accents graves est du code, sans mise en
 *   forme à l'intérieur (les blancs ___ et les * restent visibles) ;
 * - **gras** et *italique* peuvent contenir du code et l'un l'autre ;
 * - un marqueur sans fermeture est affiché tel quel.
 */

type Token =
  | { type: 'text'; value: string }
  | { type: 'code'; value: string }
  | { type: 'strong'; children: Token[] }
  | { type: 'em'; children: Token[] }

/** Position de la fermeture d'un marqueur, ou -1. Le code entre accents graves est sauté. */
function findClosing(text: string, from: number, marker: string): number {
  let index = from
  while (index < text.length) {
    if (text[index] === '`') {
      const end = text.indexOf('`', index + 1)
      if (end === -1) {
        return -1
      }
      index = end + 1
      continue
    }
    if (text.startsWith(marker, index)) {
      // « * » seul ne ferme pas sur le début d'un « ** ».
      if (marker === '*' && text.startsWith('**', index)) {
        const strongEnd = findClosing(text, index + 2, '**')
        if (strongEnd === -1) {
          return -1
        }
        index = strongEnd + 2
        continue
      }
      return index
    }
    index++
  }
  return -1
}

export function tokenize(text: string): Token[] {
  const tokens: Token[] = []
  let buffer = ''
  let index = 0

  function flush() {
    if (buffer !== '') {
      tokens.push({ type: 'text', value: buffer })
      buffer = ''
    }
  }

  while (index < text.length) {
    const char = text[index]
    if (char === '`') {
      const end = text.indexOf('`', index + 1)
      if (end > index + 1) {
        flush()
        tokens.push({ type: 'code', value: text.slice(index + 1, end) })
        index = end + 1
        continue
      }
    }
    if (text.startsWith('**', index)) {
      const end = findClosing(text, index + 2, '**')
      if (end > index + 2) {
        flush()
        tokens.push({ type: 'strong', children: tokenize(text.slice(index + 2, end)) })
        index = end + 2
        continue
      }
    } else if (char === '*' && text[index + 1] !== ' ') {
      const end = findClosing(text, index + 1, '*')
      if (end > index + 1) {
        flush()
        tokens.push({ type: 'em', children: tokenize(text.slice(index + 1, end)) })
        index = end + 1
        continue
      }
    }
    buffer += char
    index++
  }
  flush()
  return tokens
}

function render(tokens: Token[]): ReactNode[] {
  const nodes: ReactNode[] = []
  let key = 0
  for (const token of tokens) {
    key++
    if (token.type === 'text') {
      nodes.push(token.value)
    } else if (token.type === 'code') {
      nodes.push(
        <code key={key} className="inline-code">
          {token.value}
        </code>
      )
    } else if (token.type === 'strong') {
      nodes.push(<strong key={key}>{render(token.children)}</strong>)
    } else {
      nodes.push(<em key={key}>{render(token.children)}</em>)
    }
  }
  return nodes
}

/** Texte d'un cours, avec sa mise en forme (sans balise autour). */
export function Markdown({ text }: { text: string }) {
  return <>{render(tokenize(text))}</>
}
