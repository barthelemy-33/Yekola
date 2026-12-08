import { DateTime } from 'luxon'
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import User from '#models/user'
import type { Language } from '#types/content'
import { closeAllSessions } from '#services/sessions'

/**
 * Profil renvoyé par Google, réduit à ce dont on a besoin.
 */
export type GoogleProfile = {
  /** Identifiant stable chez Google (`sub`) */
  id: string
  email: string
  name: string
  emailVerified: boolean
}

/**
 * Refus métier : le contrôleur renvoie le visiteur vers le front avec ce code.
 */
export class GoogleAccountError extends Error {
  constructor(public code: string) {
    super(code)
  }
}

const UNIQUE_VIOLATION = '23505'

function isUniqueViolation(error: unknown) {
  return (error as { code?: string }).code === UNIQUE_VIOLATION
}

/**
 * Deux retours de Google en même temps pour le même compte : l'un des deux
 * bute sur une contrainte d'unicité. On recommence une fois : il trouve
 * alors ce que l'autre vient de créer.
 */
async function withRetry<T>(work: (trx: TransactionClientContract) => Promise<T>) {
  try {
    return await db.transaction(work)
  } catch (error) {
    if (!isUniqueViolation(error)) {
      throw error
    }
    return db.transaction(work)
  }
}

async function insertIdentity(
  trx: TransactionClientContract,
  userId: number,
  profile: GoogleProfile
) {
  const now = DateTime.now().toJSDate()
  await trx.table('user_identities').insert({
    user_id: userId,
    provider: 'google',
    provider_user_id: profile.id,
    email: profile.email.toLowerCase(),
    email_verified: profile.emailVerified,
    created_at: now,
    updated_at: now,
  })
}

function findIdentity(trx: TransactionClientContract, profile: GoogleProfile) {
  return trx
    .from('user_identities')
    .where({ provider: 'google', provider_user_id: profile.id })
    .forUpdate()
    .first()
}

function findGoogleOf(trx: TransactionClientContract, userId: number) {
  return trx.from('user_identities').where({ user_id: userId, provider: 'google' }).first()
}

/**
 * Nom du nouveau compte : celui de Google, sinon le début de l'email.
 */
function displayName(profile: GoogleProfile) {
  let name = profile.name.trim().slice(0, 100)
  if (name.length < 2) {
    name = profile.email.split('@')[0].slice(0, 100)
  }
  return name
}

/**
 * Le compte existant n'a jamais prouvé son email : n'importe qui a pu le
 * créer avec l'adresse de quelqu'un d'autre. Google prouve maintenant que
 * la personne qui se connecte possède l'adresse : on retire tout accès à
 * l'éventuel créateur (mot de passe, sessions, jetons « se souvenir de moi »,
 * codes en attente) et on marque l'email vérifié.
 */
async function takeOverUnverifiedAccount(trx: TransactionClientContract, user: User) {
  // Requête directe : passer par le modèle hacherait la valeur null
  await trx
    .from('users')
    .where('id', user.id)
    .update({ password: null, email_verified_at: DateTime.now().toJSDate() })
  await trx.from('email_codes').where('user_id', user.id).delete()
  await closeAllSessions(trx, user)
}

/**
 * Connexion avec Google : trouve, relie ou crée le compte Yekola.
 * Le profil doit avoir un email confirmé par Google (vérifié avant).
 */
export async function loginWithGoogle(profile: GoogleProfile, locale: Language) {
  const user = await withRetry(async (trx) => {
    // 1. Compte Google déjà relié : on connecte ce compte
    const identity = await findIdentity(trx, profile)
    if (identity) {
      await trx.from('user_identities').where('id', identity.id).update({
        email: profile.email.toLowerCase(),
        email_verified: profile.emailVerified,
        updated_at: DateTime.now().toJSDate(),
      })
      return User.findOrFail(identity.user_id, { client: trx })
    }

    // 2. Compte Yekola avec le même email : on relie
    const email = profile.email.toLowerCase()
    const existing = await User.query({ client: trx }).where('email', email).forUpdate().first()
    if (existing) {
      const otherGoogle = await findGoogleOf(trx, existing.id)
      if (otherGoogle) {
        if (existing.emailVerifiedAt) {
          // Le compte est déjà relié à un autre compte Google
          throw new GoogleAccountError('E_GOOGLE_ACCOUNT_HAS_GOOGLE')
        }
        // Email jamais prouvé : quelqu'un a pu le mettre sur son compte puis
        // relier son propre Google. Son identité Google est retirée.
        await trx.from('user_identities').where('id', otherGoogle.id).delete()
      }
      await insertIdentity(trx, existing.id, profile)
      if (!existing.emailVerifiedAt) {
        await takeOverUnverifiedAccount(trx, existing)
      }
      return existing
    }

    // 3. Aucun compte : on le crée, sans mot de passe, email déjà vérifié
    const created = await User.create(
      {
        fullName: displayName(profile),
        email,
        locale,
        emailVerifiedAt: DateTime.now(),
      },
      { client: trx }
    )
    await insertIdentity(trx, created.id, profile)
    return created
  })

  // Valeurs à jour (session_version, mot de passe retiré, rôle par défaut…)
  await user.refresh()
  return user
}

/**
 * Relier Google à un compte connecté (depuis les réglages). L'email Google
 * peut être différent de celui du compte, mais il est confirmé par Google.
 */
export async function linkGoogle(user: User, profile: GoogleProfile) {
  await withRetry(async (trx) => {
    const identity = await findIdentity(trx, profile)
    if (identity) {
      if (identity.user_id === user.id) {
        // Déjà relié à ce compte : rien à faire
        return
      }
      throw new GoogleAccountError('E_GOOGLE_ALREADY_LINKED')
    }
    if (await findGoogleOf(trx, user.id)) {
      throw new GoogleAccountError('E_GOOGLE_ACCOUNT_HAS_GOOGLE')
    }
    await insertIdentity(trx, user.id, profile)
  })
}

/**
 * Délier Google. Refusé si le compte n'a pas de mot de passe : il perdrait
 * tout moyen de se connecter.
 */
export async function unlinkGoogle(user: User) {
  if (!user.hasPassword) {
    throw new GoogleAccountError('E_LAST_LOGIN_METHOD')
  }
  await db.from('user_identities').where({ user_id: user.id, provider: 'google' }).delete()
}
