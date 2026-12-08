import { UserIdentitySchema } from '#database/schema'

export type IdentityProvider = 'google'

/**
 * Compte chez un fournisseur (Google), relié à un compte Yekola.
 * Aucun jeton du fournisseur n'est stocké.
 */
export default class UserIdentity extends UserIdentitySchema {
  declare provider: IdentityProvider
}
