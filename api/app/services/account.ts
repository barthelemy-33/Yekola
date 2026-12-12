import type User from '#models/user'
import { guestLessonsLeft } from '#services/guests'

/**
 * Charge ce qu'il faut pour renvoyer les infos du compte (UserTransformer) :
 * les identités, pour `googleLinked`, et pour un invité le nombre de leçons
 * d'essai qui lui restent (`guestLessonsLeft`).
 */
export async function loadAccount(user: User) {
  await user.load('identities')
  if (user.isGuest) {
    user.$extras.guestLessonsLeft = await guestLessonsLeft(user.id)
  }
  return user
}
