import { DateTime } from 'luxon'
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import User from '#models/user'
import type { Language } from '#types/content'
import { applyTimezone } from '#services/timezones'
import { creditGuestTrial } from '#services/rewards'
import { DEFAULT_TIMEZONE } from '#services/streaks'

/*
|--------------------------------------------------------------------------
| Comptes invités (parcours d'entrée)
|--------------------------------------------------------------------------
|
| « Continuer sur le navigateur » crée une ligne `users` marquée `is_guest`,
| sans nom, email ni mot de passe. L'invité utilise le même code que les
| élèves (inscription au cours, QCM, progression) : le serveur reste le seul
| arbitre, rien n'est cru sur parole à l'inscription.
|
| - 2 leçons au total, tous cours confondus (claimGuestLesson) ;
| - inscription : l'invité devient un vrai compte, sur la même ligne ;
| - connexion à un compte existant : sa progression y est fusionnée ;
| - invités inactifs depuis 30 jours : supprimés (pruneGuests).
|
*/

/** Nombre de leçons qu'un invité peut ouvrir, tous cours confondus. */
export const GUEST_LESSON_LIMIT = 2

/** Un invité inactif depuis ce nombre de jours est supprimé. */
export const GUEST_RETENTION_DAYS = 30

/** La dernière activité n'est réécrite qu'une fois par heure au plus. */
const TOUCH_EVERY_MINUTES = 60

export async function createGuest(locale: Language, timezone: string = DEFAULT_TIMEZONE) {
  const now = DateTime.now()
  const guest = await User.create({
    isGuest: true,
    guestStartedAt: now,
    lastActiveAt: now,
    locale,
    timezone,
  })
  // Valeurs posées par la base (rôle, session_version…)
  await guest.refresh()
  return guest
}

/**
 * Leçons d'essai qui restent à un invité (0 à GUEST_LESSON_LIMIT) : chaque
 * leçon ouverte (ligne de progression, même sans QCM) prend une place, comme
 * dans claimGuestLesson. Le front s'en sert pour choisir ses écrans ; c'est
 * toujours claimGuestLesson qui décide.
 */
export async function guestLessonsLeft(guestId: number): Promise<number> {
  const rows = await db
    .from('user_progress')
    .where('user_id', guestId)
    .whereNotNull('lesson_id')
    .count('* as total')
  const opened = Number(rows[0]?.total ?? 0)
  return Math.max(0, GUEST_LESSON_LIMIT - opened)
}

/**
 * L'invité peut-il ouvrir cette leçon ? Oui s'il l'a déjà ouverte, ou s'il
 * en a ouvert moins de GUEST_LESSON_LIMIT : la leçon est alors marquée
 * ouverte (ligne de progression sans tentative), ce qui prend une place.
 *
 * Verrou sur la ligne de l'invité : deux leçons demandées en même temps ne
 * peuvent pas dépasser la limite.
 */
export async function claimGuestLesson(guestId: number, lessonId: number): Promise<boolean> {
  return db.transaction(async (trx) => {
    await trx.from('users').where('id', guestId).forUpdate().first()
    const rows = await trx
      .from('user_progress')
      .where('user_id', guestId)
      .whereNotNull('lesson_id')
      .select('lesson_id')
    let opened = 0
    for (const row of rows) {
      if (row.lesson_id === lessonId) {
        return true
      }
      opened++
    }
    if (opened >= GUEST_LESSON_LIMIT) {
      return false
    }
    await trx.rawQuery(
      `insert into user_progress (user_id, lesson_id, attempts, created_at, updated_at)
       values (?, ?, 0, now(), now())
       on conflict (user_id, lesson_id) do nothing`,
      [guestId, lessonId]
    )
    return true
  })
}

/**
 * Inscription depuis une session invité : la ligne devient un vrai compte et
 * garde tout (onboarding, inscriptions, progression). La date de création
 * devient celle de l'inscription ; guest_started_at garde le début comme
 * invité (taux de conversion).
 *
 * Ses leçons d'essai lui rapportent alors leurs XP (creditGuestTrial), et
 * aujourd'hui compte pour sa série s'il en a réussi une aujourd'hui.
 *
 * Renvoie null si la ligne n'est plus un invité (inscription envoyée deux
 * fois) : l'appelant crée alors un compte comme d'habitude.
 */
export async function convertGuest(
  guestId: number,
  account: {
    fullName: string
    email: string
    password: string | null
    locale: Language | null
    /** Fuseau du navigateur (undefined : garder celui de l'invité). */
    timezone?: string
  },
  trx?: TransactionClientContract
): Promise<User | null> {
  const work = async (client: TransactionClientContract) => {
    const guest = await User.query({ client }).where('id', guestId).forUpdate().first()
    if (!guest || !guest.isGuest) {
      return null
    }
    guest.fullName = account.fullName
    guest.email = account.email
    if (account.password !== null) {
      guest.password = account.password
    }
    if (account.locale !== null) {
      guest.locale = account.locale
    }
    applyTimezone(guest, account.timezone)
    guest.isGuest = false
    guest.lastActiveAt = null
    guest.createdAt = DateTime.now()
    await guest.save()
    await creditGuestTrial(client, guestId, guestId)
    // Le jeton « se souvenir de moi » de l'invité ne sert plus : la session
    // du vrai compte en reçoit un nouveau si l'élève le demande.
    await client.from('remember_me_tokens').where('tokenable_id', guestId).delete()
    return guest
  }
  if (trx) {
    return work(trx)
  }
  return db.transaction(work)
}

/**
 * Connexion à un compte existant depuis une session invité : la progression
 * de l'invité rejoint le compte, puis l'invité est supprimé (ses essais de
 * QCM et jetons partent avec lui, en cascade).
 *
 * - inscriptions aux cours : celles qui manquent sont ajoutées ;
 * - progression : meilleur score, essais additionnés, première réussite ;
 * - onboarding : repris seulement si le compte ne l'a pas fait ;
 * - XP : les leçons d'essai sont créditées au compte (une leçon déjà
 *   réussie par le compte ne rapporte rien : pas de XP comptés deux
 *   fois) ; aujourd'hui compte pour la série si l'invité a réussi une
 *   leçon aujourd'hui.
 *
 * Verrou sur la ligne de l'invité : deux connexions simultanées ne
 * fusionnent qu'une fois (la seconde ne trouve plus d'invité).
 * Les stats par question ne changent pas (déjà comptées à la réponse).
 */
export async function mergeGuestInto(
  trx: TransactionClientContract,
  guestId: number,
  accountId: number
) {
  if (guestId === accountId) {
    return false
  }
  const guest = await trx
    .from('users')
    .where('id', guestId)
    .where('is_guest', true)
    .forUpdate()
    .first()
  if (!guest) {
    return false
  }

  await trx.rawQuery(
    `insert into enrollments (user_id, course_id, started_at, last_activity_at)
     select ?, course_id, started_at, last_activity_at from enrollments where user_id = ?
     on conflict (user_id, course_id) do update set
       last_activity_at = greatest(enrollments.last_activity_at, excluded.last_activity_at)`,
    [accountId, guestId]
  )

  await trx.rawQuery(
    `insert into user_progress
       (user_id, lesson_id, best_score, attempts, completed_at, created_at, updated_at)
     select ?, lesson_id, best_score, attempts, completed_at, created_at, now()
     from user_progress where user_id = ? and lesson_id is not null
     on conflict (user_id, lesson_id) do update set
       best_score = greatest(user_progress.best_score, excluded.best_score),
       attempts = user_progress.attempts + excluded.attempts,
       completed_at = least(user_progress.completed_at, excluded.completed_at),
       updated_at = now()`,
    [accountId, guestId]
  )

  if (guest.onboarding_completed_at !== null) {
    await trx.from('users').where('id', accountId).whereNull('onboarding_completed_at').update({
      onboarding_completed_at: guest.onboarding_completed_at,
      onboarding_goal: guest.onboarding_goal,
      onboarding_experience: guest.onboarding_experience,
      onboarding_daily_minutes: guest.onboarding_daily_minutes,
      onboarding_source: guest.onboarding_source,
    })
  }

  // Avant la suppression : les essais de QCM de l'invité partent avec lui
  await creditGuestTrial(trx, guestId, accountId)

  await trx.from('users').where('id', guestId).delete()
  return true
}

/**
 * Note l'activité d'un invité (au plus une écriture par heure).
 */
export async function touchGuest(user: User) {
  if (!user.isGuest) {
    return
  }
  const limit = DateTime.now().minus({ minutes: TOUCH_EVERY_MINUTES })
  if (user.lastActiveAt && user.lastActiveAt > limit) {
    return
  }
  await db
    .from('users')
    .where('id', user.id)
    .where('is_guest', true)
    .update({ last_active_at: new Date() })
}

/**
 * Supprime les invités inactifs depuis `days` jours, avec leurs données
 * (inscriptions, progression, essais : clés étrangères en cascade).
 * Renvoie le nombre d'invités supprimés.
 */
export async function pruneGuests(days = GUEST_RETENTION_DAYS) {
  const before = DateTime.now().minus({ days }).toJSDate()
  const deleted = await db
    .from('users')
    .where('is_guest', true)
    .where((query) => {
      query.where('last_active_at', '<', before).orWhere((never) => {
        never.whereNull('last_active_at').where('guest_started_at', '<', before)
      })
    })
    .delete()
  return Number(deleted)
}
