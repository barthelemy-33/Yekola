import * as csstree from 'css-tree'
import type { CssCheck } from '#types/content'
import { normalizeCss } from '#services/exercises/normalize'

type Declaration = { property: string; value: string }

/** Contexte des règles écrites hors de tout `@media`. */
const TOP_LEVEL = ''

/** Contexte des règles placées dans une autre règle @ (@supports…) : jamais vérifiées. */
const OTHER_AT_RULE = '@other'

/**
 * Vérifie du CSS d'élève SANS l'exécuter : le code est seulement analysé
 * (css-tree, tolérant aux erreurs). On regarde les règles ÉCRITES, sans
 * calculer la cascade : pour une propriété déclarée plusieurs fois pour un
 * même sélecteur, la dernière déclaration compte.
 *
 * Les règles sont rangées par contexte : hors `@media`, ou dans un `@media`
 * précis. Une vérification sans `media` ne regarde que les règles hors
 * `@media` ; avec `media`, seulement celles de ce `@media`.
 */
export function runCssChecks(code: string, checks: CssCheck[]): boolean[] {
  const rules = collectRules(code)
  const results: boolean[] = []
  for (const check of checks) {
    let context = TOP_LEVEL
    if (check.media !== undefined) {
      context = normalizeMedia(check.media)
    }
    const declarations = rules.get(ruleKey(context, normalizeCss(check.selector)))
    if (check.kind === 'css_rule_exists') {
      results.push(declarations !== undefined)
      continue
    }
    results.push(propertyMatches(check, declarations))
  }
  return results
}

/**
 * Normalise une condition de media query : espaces, casse, et préfixe
 * « screen and » / « only screen and » / « all and » ignorés, pour que
 * `@media screen and (min-width:768px)` corresponde à '(min-width: 768px)'.
 */
export function normalizeMedia(value: string) {
  return normalizeCss(value)
    .replace(/\s*:\s*/g, ':')
    .replace(/^(only\s+)?(screen|all)\s+and\s*/, '')
}

function ruleKey(context: string, selector: string) {
  return `${context}\u0000${selector}`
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
 * Contexte d'une règle : la règle @ la plus proche qui la contient.
 */
function contextOf(atrule: csstree.Atrule | null) {
  if (!atrule) {
    return TOP_LEVEL
  }
  if (atrule.name.toLowerCase() === 'media' && atrule.prelude) {
    return normalizeMedia(csstree.generate(atrule.prelude))
  }
  return OTHER_AT_RULE
}

/**
 * (contexte, sélecteur normalisé) → déclarations, dans l'ordre d'écriture.
 * Une règle « h1, h2 { … } » compte pour h1 et pour h2.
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
      const context = contextOf(this.atrule)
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
        const key = ruleKey(context, normalizeCss(csstree.generate(selector)))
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
