import { readCurrentCourse } from './courses.ts'
import { coursePath, PATHS } from './redirects.ts'
import type { User } from './types.ts'

/**
 * Adresse de « Mon cours » : /apprendre pour un élève connecté (le cours y est
 * choisi) ; pour un visiteur, le dernier cours ouvert sur l'appareil, sinon
 * le catalogue.
 */
export function myCourseHref(user: User | null): string {
  if (user) {
    return PATHS.learn
  }
  const stored = readCurrentCourse()
  if (stored) {
    return coursePath(stored)
  }
  return PATHS.catalogue
}
