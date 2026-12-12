import type { User } from './types.ts'

/*
 * Écran de fin d'un invité (parcours d'entrée). Le serveur compte une leçon
 * d'essai dès qu'elle est ouverte ; l'invite ne s'affiche donc que sur une
 * leçon RÉUSSIE (jamais après un échec au QCM, ni pendant « Réessayer ») :
 * - suggest : il reste une leçon d'essai → « C'est le moment de créer ton
 *   profil » (Créer un profil / Plus tard) ;
 * - required : plus aucune → compte obligatoire pour continuer.
 */
export type GuestPrompt = 'suggest' | 'required' | null

export function guestPrompt(user: User | null, passed: boolean): GuestPrompt {
  if (!user || !user.isGuest || !passed) {
    return null
  }
  if (user.guestLessonsLeft === 0) {
    return 'required'
  }
  return 'suggest'
}
