/**
 * Adresse de contact (lien « Contact » du bas de page). Réglée au build par
 * VITE_CONTACT_EMAIL, en attendant le nom de domaine. Sans adresse valable,
 * le lien est caché plutôt que cassé.
 */
export function contactEmail(value: unknown = import.meta.env.VITE_CONTACT_EMAIL): string | null {
  if (typeof value !== 'string') {
    return null
  }
  const email = value.trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return null
  }
  return email
}
