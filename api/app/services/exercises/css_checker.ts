import * as csstree from 'css-tree'
import type { CssCheck } from '#types/content'
import { normalizeCss } from '#services/exercises/normalize'

type Declaration = { property: string; value: string }

/**
 * Vérifie du CSS d'élève SANS l'exécuter : le code est seulement analysé
 * (css-tree, tolérant aux erreurs). On regarde les règles ÉCRITES, sans
 * calculer la cascade : pour une propriété déclarée plusieurs fois pour un
 * même sélecteur, la dernière déclaration compte.
 */
export function runCssChecks(code: string, checks: CssCheck[]): boolean[] {
  const rules = collectRules(code)
  const results: boolean[] = []
  for (const check of checks) {
    const declarations = rules.get(normalizeCss(check.selector))
    if (check.kind === 'css_rule_exists') {
      results.push(declarations !== undefined)
      continue
    }
    results.push(propertyMatches(check, declarations))
  }
  return results
}

function propertyMatches(
  check: Extract<CssCheck, { kind: 'css_property' }>,
  declarations: Declaration[] | undefined
) {
  if (!declarations) {
    return false
  }
  const property = check.property.toLowerCase()
  let last: string | null = null
  for (const declaration of declarations) {
    if (declaration.property === property) {
      last = declaration.value
    }
  }
  if (last === null) {
    return false
  }
  if (check.values === undefined) {
    return true
  }
  for (const accepted of check.values) {
    if (normalizeCss(accepted) === last) {
      return true
    }
  }
  return false
}

/**
 * Sélecteur normalisé → déclarations (dans l'ordre d'écriture). Une règle
 * « h1, h2 { … } » compte pour h1 et pour h2.
 */
function collectRules(code: string) {
  const rules = new Map<string, Declaration[]>()
  const ast = csstree.parse(code, {
    parseValue: false,
    parseCustomProperty: false,
    onParseError: () => {},
  })

  csstree.walk(ast, {
    visit: 'Rule',
    enter(rule) {
      if (rule.prelude.type !== 'SelectorList') {
        return
      }
      const declarations: Declaration[] = []
      for (const child of rule.block.children) {
        if (child.type === 'Declaration') {
          declarations.push({
            property: child.property.toLowerCase(),
            value: normalizeCss(csstree.generate(child.value)),
          })
        }
      }
      for (const selector of rule.prelude.children) {
        const key = normalizeCss(csstree.generate(selector))
        const existing = rules.get(key)
        if (existing) {
          for (const declaration of declarations) {
            existing.push(declaration)
          }
        } else {
          rules.set(key, [...declarations])
        }
      }
    },
  })
  return rules
}
