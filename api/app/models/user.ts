import { UserSchema } from '#database/schema'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { DbRememberMeTokensProvider } from '@adonisjs/auth/session'

export type UserRole = 'user' | 'admin'

export default class User extends compose(UserSchema, withAuthFinder(hash)) {
  static rememberMeTokens = DbRememberMeTokensProvider.forModel(User)

  /**
   * ⚠️ Le rôle ne doit JAMAIS venir d'une requête HTTP : aucun validateur
   * ne doit accepter de champ `role`, et on ne passe jamais le corps de la
   * requête directement à User.create() ou user.merge().
   * Le rôle admin s'attribue uniquement à la main en base.
   */
  declare role: UserRole

  get isAdmin() {
    return this.role === 'admin'
  }
}
