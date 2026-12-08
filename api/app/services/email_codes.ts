import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import env from '#start/env'

/**
 * Codes à 6 chiffres envoyés par email, pour le mot de passe oublié et la
 * vérification de l'email. Mêmes règles pour les deux usages :
 * - tirage cryptographique (crypto.randomInt) ;
 * - stocké seulement sous forme d'empreinte HMAC-SHA256 (clé du serveur,
 *   usage et utilisateur compris : un code ne sert qu'à son usage) ;
 * - valable 15 minutes, 5 essais au plus, usage unique ;
 * - un seul code actif par compte et par usage.
 *
 * ⚠️ Le code en clair ne quitte ce service que pour être mis dans l'email :
 * il n'est jamais journalisé ni renvoyé par l'API.
 */
export type CodePurpose = 'reset_password' | 'verify_email' | 'change_email' | 'delete_account'

export const CODE_TTL_MINUTES = 15
export const CODE_MAX_ATTEMPTS = 5

function digest(userId: number, purpose: CodePurpose, code: string) {
  return createHmac('sha256', env.get('EMAIL_CODE_SECRET').release())
    .update(`${purpose}:${userId}:${code}`)
    .digest('hex')
}

function sameDigest(a: string, b: string) {
  const left = Buffer.from(a, 'hex')
  const right = Buffer.from(b, 'hex')
  return left.length === right.length && timingSafeEqual(left, right)
}

/**
 * Crée un nouveau code (il remplace le précédent du même usage) et le renvoie
 * en clair, pour l'email.
 */
export async function issueCode(userId: number, purpose: CodePurpose) {
  const code = randomInt(0, 1_000_000).toString().padStart(6, '0')
  const now = DateTime.now()
  await db
    .table('email_codes')
    .insert({
      user_id: userId,
      purpose,
      code_hash: digest(userId, purpose, code),
      expires_at: now.plus({ minutes: CODE_TTL_MINUTES }).toJSDate(),
      attempts: 0,
      created_at: now.toJSDate(),
    })
    .onConflict(['user_id', 'purpose'])
    .merge(['code_hash', 'expires_at', 'attempts', 'created_at'])
  return code
}

/**
 * Vérifie un code. Vrai seulement si le code existe, n'a pas expiré et
 * correspond ; il est alors détruit (usage unique). Un code faux compte un
 * essai ; au 5e essai faux, le code est détruit. La ligne est verrouillée
 * pendant la vérification : des essais simultanés ne dépassent pas 5.
 */
export async function verifyCode(userId: number, purpose: CodePurpose, code: string) {
  const candidate = digest(userId, purpose, code)
  return db.transaction(async (trx) => {
    const row = await trx
      .from('email_codes')
      .where({ user_id: userId, purpose })
      .forUpdate()
      .first()
    if (!row) {
      return false
    }
    const remove = () => trx.from('email_codes').where('id', row.id).delete()

    if (DateTime.fromJSDate(row.expires_at) <= DateTime.now()) {
      await remove()
      return false
    }
    if (sameDigest(row.code_hash, candidate)) {
      await remove()
      return true
    }
    if (row.attempts + 1 >= CODE_MAX_ATTEMPTS) {
      await remove()
    } else {
      await trx
        .from('email_codes')
        .where('id', row.id)
        .update({ attempts: row.attempts + 1 })
    }
    return false
  })
}
