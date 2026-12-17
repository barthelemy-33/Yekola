import { UserSchema } from '#database/schema'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { DbRememberMeTokensProvider } from '@adonisjs/auth/session'
import { column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import Enrollment from '#models/enrollment'
import UserProgress from '#models/user_progress'
import UserIdentity from '#models/user_identity'
import { clock } from '#services/clock'
import { localDay, visibleStreak } from '#services/streaks'
import type { Avatar } from '#types/avatar'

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

  /**
   * Avatar (app/types/avatar.ts), null : initiale dans un cercle. Le pilote
   * pg enverrait un tableau JS comme un tableau PostgreSQL : on l'écrit en
   * JSON pour la colonne jsonb.
   */
  @column({
    prepare: (value: Avatar | null) => {
      if (value === null) {
        return null
      }
      return JSON.stringify(value)
    },
  })
  declare avatar: Avatar | null

  @hasMany(() => Enrollment)
  declare enrollments: HasMany<typeof Enrollment>

  @hasMany(() => UserProgress)
  declare progress: HasMany<typeof UserProgress>

  @hasMany(() => UserIdentity)
  declare identities: HasMany<typeof UserIdentity>

  get isAdmin() {
    return this.role === 'admin'
  }

  /**
   * Email d'un vrai compte. Un invité n'en a pas : les routes du compte et
   * les emails lui sont refusés avant d'arriver ici (middleware auth). Si
   * ça arrivait quand même, on échoue plutôt que d'écrire à « null ».
   */
  get accountEmail(): string {
    if (!this.email) {
      throw new Error(`Compte ${this.id} sans email (invité ?)`)
    }
    return this.email
  }

  /**
   * Leçons d'essai qui restent à un invité (null pour un vrai compte).
   * Calculé par loadAccount (app/services/account.ts) : on échoue plutôt que
   * de renvoyer un chiffre faux s'il n'a pas été appelé.
   */
  get guestLessonsLeft(): number | null {
    if (!this.isGuest) {
      return null
    }
    const left = this.$extras.guestLessonsLeft
    if (typeof left !== 'number') {
      throw new Error(`Invité ${this.id} : loadAccount() n'a pas été appelé`)
    }
    return left
  }

  /** XP total (null pour un invité : il n'en gagne pas). */
  get xp(): number | null {
    if (this.isGuest) {
      return null
    }
    return this.xpTotal
  }

  /**
   * Série vue aujourd'hui, chez l'élève (null pour un invité) : 0 si elle
   * est cassée, `doneToday` s'il a déjà réussi une leçon aujourd'hui.
   */
  get streak() {
    if (this.isGuest) {
      return null
    }
    let lastDay: string | null = null
    if (this.streakLastDay) {
      lastDay = this.streakLastDay.toISODate()
    }
    const today = localDay(clock.now(), this.timezone)
    const view = visibleStreak({ count: this.streakCount, best: this.streakBest, lastDay }, today)
    return { ...view, goal: this.streakGoal }
  }

  get emailVerified() {
    return Boolean(this.emailVerifiedAt)
  }

  get hasPassword() {
    return Boolean(this.password)
  }

  /**
   * Compte Google relié ? (les identités doivent être chargées :
   * voir loadAccount dans app/services/account.ts)
   */
  get googleLinked() {
    if (!this.identities) {
      return false
    }
    for (const identity of this.identities) {
      if (identity.provider === 'google') {
        return true
      }
    }
    return false
  }

  /**
   * Un compte créé avec Google n'a pas de mot de passe : la connexion par
   * mot de passe est refusée, avec le même temps de calcul qu'un mot de
   * passe faux (on ne révèle pas que le compte n'a pas de mot de passe).
   */
  async verifyPassword(plainPassword: string) {
    if (!this.password) {
      await hash.make(plainPassword)
      return false
    }
    return super.verifyPassword(plainPassword)
  }
}
