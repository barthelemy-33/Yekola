import type User from '#models/user'

/**
 * Charge ce qu'il faut pour renvoyer les infos du compte (UserTransformer) :
 * les identités, pour `googleLinked`.
 */
export async function loadAccount(user: User) {
  await user.load('identities')
  return user
}
