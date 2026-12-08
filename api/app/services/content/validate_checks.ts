import { CHECK_KINDS_BY_LANGUAGE, type CodeLanguage } from '#types/content'
import { isValidSelector } from '#services/exercises/html_checker'

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/

function isBlank(value: unknown) {
  return typeof value !== 'string' || value.trim() === ''
}

function isNonNegativeInteger(value: unknown) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

/**
 * Vrai si la valeur est du JSON pur (pas de fonction, undefined, NaN…).
 */
export function isJsonValue(value: unknown): boolean {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') {
    return true
  }
  if (typeof value === 'number') {
    return Number.isFinite(value)
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      if (!isJsonValue(item)) {
        return false
      }
    }
    return true
  }
  if (typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    for (const item of Object.values(value)) {
      if (!isJsonValue(item)) {
        return false
      }
    }
    return true
  }
  return false
}

/**
 * Vérifie une vérification d'exercice selon son `kind` (format défini dans
 * #types/content). Ajoute les erreurs trouvées à `errors`.
 */
export function validateCheck(
  errors: string[],
  where: string,
  language: CodeLanguage,
  check: Record<string, unknown>
) {
  const kind = String(check.kind)
  const allowed = CHECK_KINDS_BY_LANGUAGE[language]
  if (allowed === undefined || !allowed.includes(kind)) {
    errors.push(`${where} : vérification « ${kind} » impossible pour un exercice ${language}`)
    return
  }
  if (isBlank(check.label)) {
    errors.push(`${where} : label manquant`)
  }
  if (check.hint !== undefined && isBlank(check.hint)) {
    errors.push(`${where} : hint vide`)
  }

  if (kind.startsWith('html_')) {
    if (isBlank(check.selector) || !isValidSelector(String(check.selector))) {
      errors.push(`${where} : sélecteur invalide`)
    }
  }
  if (kind.startsWith('css_') && isBlank(check.selector)) {
    errors.push(`${where} : sélecteur manquant`)
  }
  if (check.media !== undefined) {
    if (!kind.startsWith('css_')) {
      errors.push(`${where} : media est réservé aux vérifications CSS`)
    } else if (isBlank(check.media)) {
      errors.push(`${where} : media vide`)
    }
  }

  if (kind === 'html_element_count') {
    if (check.min === undefined && check.max === undefined) {
      errors.push(`${where} : min ou max obligatoire`)
    }
    if (check.min !== undefined && !isNonNegativeInteger(check.min)) {
      errors.push(`${where} : min doit être un entier positif`)
    }
    if (check.max !== undefined && !isNonNegativeInteger(check.max)) {
      errors.push(`${where} : max doit être un entier positif`)
    }
    if (
      isNonNegativeInteger(check.min) &&
      isNonNegativeInteger(check.max) &&
      Number(check.min) > Number(check.max)
    ) {
      errors.push(`${where} : min est plus grand que max`)
    }
  }

  if (kind === 'html_element_text') {
    if (isBlank(check.text)) {
      errors.push(`${where} : texte attendu manquant`)
    }
    if (check.match !== undefined && check.match !== 'contains' && check.match !== 'equals') {
      errors.push(`${where} : match doit valoir 'contains' ou 'equals'`)
    }
  }

  if (kind === 'html_attribute') {
    if (isBlank(check.attribute)) {
      errors.push(`${where} : attribut manquant`)
    }
    if (check.value !== undefined && typeof check.value !== 'string') {
      errors.push(`${where} : value doit être un texte`)
    }
  }

  if (kind === 'css_property') {
    if (isBlank(check.property)) {
      errors.push(`${where} : propriété manquante`)
    }
    if (check.values !== undefined) {
      let valid = Array.isArray(check.values) && check.values.length > 0
      if (valid) {
        for (const value of check.values as unknown[]) {
          if (isBlank(value)) {
            valid = false
          }
        }
      }
      if (!valid) {
        errors.push(`${where} : values doit être une liste de valeurs non vides`)
      }
    }
  }

  if (kind === 'js_function_returns') {
    if (typeof check.function !== 'string' || !IDENTIFIER.test(check.function)) {
      errors.push(`${where} : nom de fonction invalide`)
    }
    if (!Array.isArray(check.args) || !isJsonValue(check.args)) {
      errors.push(`${where} : args doit être une liste de valeurs JSON`)
    }
    if (!('expected' in check) || !isJsonValue(check.expected)) {
      errors.push(`${where} : expected doit être une valeur JSON`)
    }
  }

  if (kind === 'js_variable_equals') {
    if (typeof check.variable !== 'string' || !IDENTIFIER.test(check.variable)) {
      errors.push(`${where} : nom de variable invalide`)
    }
    if (!('expected' in check) || !isJsonValue(check.expected)) {
      errors.push(`${where} : expected doit être une valeur JSON`)
    }
  }

  if (kind === 'js_console_output') {
    let valid = Array.isArray(check.lines) && check.lines.length > 0
    if (valid) {
      for (const line of check.lines as unknown[]) {
        if (typeof line !== 'string') {
          valid = false
        }
      }
    }
    if (!valid) {
      errors.push(`${where} : lines doit être une liste de textes`)
    }
  }
}
