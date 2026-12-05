import { parseDocument } from 'htmlparser2'
import { selectAll } from 'css-select'
import { textContent } from 'domutils'
import type { AnyNode, Element } from 'domhandler'
import type { HtmlCheck } from '#types/content'
import { normalizeText } from '#services/exercises/normalize'

/**
 * Vérifie du HTML d'élève SANS l'exécuter : le code est seulement analysé
 * (htmlparser2). Aucun script n'est lancé, aucune ressource n'est chargée.
 * Les sélecteurs viennent de notre contenu, jamais de l'élève.
 */
export function runHtmlChecks(code: string, checks: HtmlCheck[]): boolean[] {
  const document = parseDocument(code)
  const results: boolean[] = []
  for (const check of checks) {
    const elements = selectAll<AnyNode, Element>(check.selector, document)
    results.push(passes(check, elements))
  }
  return results
}

function passes(check: HtmlCheck, elements: Element[]) {
  if (check.kind === 'html_element_exists') {
    return elements.length > 0
  }

  if (check.kind === 'html_element_count') {
    if (check.min !== undefined && elements.length < check.min) {
      return false
    }
    if (check.max !== undefined && elements.length > check.max) {
      return false
    }
    return true
  }

  if (check.kind === 'html_element_text') {
    const expected = normalizeText(check.text)
    for (const element of elements) {
      const text = normalizeText(textContent(element))
      if (check.match === 'equals' && text === expected) {
        return true
      }
      if (check.match !== 'equals' && text.includes(expected)) {
        return true
      }
    }
    return false
  }

  // html_attribute
  for (const element of elements) {
    const value = element.attribs[check.attribute.toLowerCase()]
    if (value === undefined) {
      continue
    }
    if (check.value === undefined || value.trim() === check.value) {
      return true
    }
  }
  return false
}

/**
 * Vérifie qu'un sélecteur est valide (utilisé par validateContent).
 */
export function isValidSelector(selector: string) {
  try {
    selectAll<AnyNode, Element>(selector, parseDocument(''))
    return true
  } catch {
    return false
  }
}
