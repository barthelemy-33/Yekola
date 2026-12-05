/**
 * Normalisation commune : espaces regroupés, bords retirés, minuscules.
 */
export function normalizeText(value: string) {
  return value.replace(/\s+/g, ' ').trim().toLowerCase()
}

/**
 * Normalisation d'un sélecteur ou d'une valeur CSS : en plus, pas d'espace
 * autour des virgules, des parenthèses et des combinateurs > + ~.
 */
export function normalizeCss(value: string) {
  return normalizeText(value)
    .replace(/\s*([,()>+~])\s*/g, '$1')
    .replace(/\s*!important$/, '')
}
