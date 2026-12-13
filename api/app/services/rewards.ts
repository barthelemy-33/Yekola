import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { clock } from '#services/clock'
import { localDay, streakAfter, type StreakState } from '#services/streaks'

/*
|--------------------------------------------------------------------------
| XP et série de jours (Phase 4 avancée)
|--------------------------------------------------------------------------
|
| Le serveur est le seul arbitre : les XP se gagnent à la fin d'un QCM
| réussi, dans la transaction qui valide la leçon. Le navigateur ne reçoit
| que le résultat. Un invité ne gagne rien ; à son inscription (ou à sa
| connexion à un compte existant), ses leçons d'essai sont créditées
| (creditGuestTrial).
|
| - leçon réussie la 1re fois : 10 XP, +5 si le QCM est parfait (100 %) ;
| - révision réussie d'une leçon déjà validée : 2 XP, une fois par leçon et
|   par jour ;
| - exercice de fin de niveau réussi la 1re fois : 20 XP, ou 30 si cette
|   réussite fait sauter le niveau par test (30 en tout, pas 20 + 30) ;
| - exercice déjà réussi, réussi à nouveau : 2 XP, une fois par exercice et
|   par jour ;
| - un jour (chez l'élève) avec au moins une leçon ou un exercice réussi
|   compte pour la série.
|
*/

export const LESSON_XP = 10
export const PERFECT_BONUS_XP = 5
export const REVISION_XP = 2
export const EXERCISE_XP = 20
export const EXERCISE_SKIP_XP = 30
export const EXERCISE_REDO_XP = 2

export type Rewards = {
  /** XP gagnés par ce QCM ou cet exercice (0 si la révision du jour a déjà rapporté). */
  xpGained: number
  xpTotal: number
  streak: {
    count: number
    best: number
    goal: number | null
    /** La série vient de gagner un jour (première réussite du jour). */
    extended: boolean
    /** L'objectif vient d'être atteint (ce jour-ci exactement). */
    goalReached: boolean
  }
}

type UserRow = {
  id: number
  timezone: string
  xp_total: number
  streak_count: number
  streak_best: number
  streak_last_day: string | null
  streak_goal: number | null
}

/** Ligne de l'élève, verrouillée jusqu'à la fin de la transaction. */
async function lockUser(trx: TransactionClientContract, userId: number): Promise<UserRow> {
  const result = await trx.rawQuery(
    `select id, timezone, xp_total, streak_count, streak_best,
       streak_last_day::text as streak_last_day, streak_goal
     from users where id = ? for update`,
    [userId]
  )
  return result.rows[0]
}

/**
 * Un gain d'XP. Rien si les index uniques le refusent (réussite déjà
 * comptée, révision du jour déjà comptée). Renvoie les XP vraiment gagnés.
 */
type XpEvent =
  | { userId: number; source: 'lesson' | 'revision'; lessonId: number; amount: number }
  | { userId: number; source: 'exercise' | 'exercise_redo'; exerciseId: number; amount: number }

async function insertXp(
  trx: TransactionClientContract,
  event: XpEvent,
  day: string,
  at: Date
): Promise<number> {
  // Colonne visée : une leçon ou un exercice (nom fixé ici, jamais venu de l'élève)
  let target = 'lesson_id'
  let targetId: number
  if ('lessonId' in event) {
    targetId = event.lessonId
  } else {
    target = 'level_exercise_id'
    targetId = event.exerciseId
  }
  const result = await trx.rawQuery(
    `insert into xp_events (user_id, source, ${target}, amount, earned_on, created_at)
     values (?, ?, ?, ?, ?, ?)
     on conflict do nothing
     returning amount`,
    [event.userId, event.source, targetId, event.amount, day, at]
  )
  if (result.rows.length === 0) {
    return 0
  }
  return result.rows[0].amount
}

/** XP de réussite d'une leçon (la 1re fois) : 10, +5 si le QCM est parfait. */
function passXp(score: number) {
  if (score === 100) {
    return LESSON_XP + PERFECT_BONUS_XP
  }
  return LESSON_XP
}

/** XP d'une leçon réussie à l'instant `at` : réussite (1re fois) ou révision. */
async function awardLessonPass(
  trx: TransactionClientContract,
  user: UserRow,
  lessonId: number,
  score: number,
  at: Date
): Promise<number> {
  const day = localDay(at, user.timezone)
  const event = { userId: user.id, source: 'lesson' as const, lessonId, amount: passXp(score) }
  const first = await insertXp(trx, event, day, at)
  if (first > 0) {
    return first
  }
  return insertXp(
    trx,
    { userId: user.id, source: 'revision', lessonId, amount: REVISION_XP },
    day,
    at
  )
}

/** Jour actif : noté, et la série avance si c'est un nouveau jour. */
async function recordActiveDay(trx: TransactionClientContract, user: UserRow, day: string) {
  const state: StreakState = {
    count: user.streak_count,
    best: user.streak_best,
    lastDay: user.streak_last_day,
  }
  await trx.rawQuery(
    `insert into activity_days (user_id, day, created_at) values (?, ?, ?)
     on conflict do nothing`,
    [user.id, day, clock.now()]
  )
  const next = streakAfter(state, day)
  // Rien à écrire si la série ne bouge pas
  if (next.extended) {
    await trx.from('users').where('id', user.id).update({
      streak_count: next.count,
      streak_best: next.best,
      streak_last_day: next.lastDay,
    })
  }
  return next
}

async function addXp(trx: TransactionClientContract, user: UserRow, gained: number) {
  if (gained > 0) {
    await trx
      .from('users')
      .where('id', user.id)
      .update({ xp_total: trx.raw('xp_total + ?', [gained]) })
  }
  return user.xp_total + gained
}

/** XP d'un exercice réussi : 1re réussite (20, ou 30 si saut par test) ou nouvelle réussite (2 par jour). */
async function awardExercisePass(
  trx: TransactionClientContract,
  user: UserRow,
  exerciseId: number,
  skippedLevel: boolean,
  at: Date
): Promise<number> {
  const day = localDay(at, user.timezone)
  let amount = EXERCISE_XP
  if (skippedLevel) {
    amount = EXERCISE_SKIP_XP
  }
  const first = await insertXp(
    trx,
    { userId: user.id, source: 'exercise', exerciseId, amount },
    day,
    at
  )
  if (first > 0) {
    return first
  }
  return insertXp(
    trx,
    { userId: user.id, source: 'exercise_redo', exerciseId, amount: EXERCISE_REDO_XP },
    day,
    at
  )
}

/** Après un gain : total d'XP, jour actif, série. */
async function settleRewards(
  trx: TransactionClientContract,
  user: UserRow,
  gained: number,
  at: Date
): Promise<Rewards> {
  const xpTotal = await addXp(trx, user, gained)
  const streak = await recordActiveDay(trx, user, localDay(at, user.timezone))
  return {
    xpGained: gained,
    xpTotal,
    streak: {
      count: streak.count,
      best: streak.best,
      goal: user.streak_goal,
      extended: streak.extended,
      goalReached: streak.extended && streak.count === user.streak_goal,
    },
  }
}

/**
 * QCM réussi par un élève (pas un invité) : XP, jour actif, série.
 * À appeler dans la transaction qui valide la leçon.
 */
export async function rewardLessonPass(
  trx: TransactionClientContract,
  userId: number,
  lessonId: number,
  score: number
): Promise<Rewards> {
  const user = await lockUser(trx, userId)
  const at = clock.now()
  const gained = await awardLessonPass(trx, user, lessonId, score, at)
  return settleRewards(trx, user, gained, at)
}

/**
 * Exercice de fin de niveau réussi : XP, jour actif, série.
 * `skippedLevel` : cette réussite a validé le niveau « sauté par test ».
 * À appeler dans la transaction qui valide le niveau.
 */
export async function rewardExercisePass(
  trx: TransactionClientContract,
  userId: number,
  exerciseId: number,
  skippedLevel: boolean
): Promise<Rewards> {
  const user = await lockUser(trx, userId)
  const at = clock.now()
  const gained = await awardExercisePass(trx, user, exerciseId, skippedLevel, at)
  return settleRewards(trx, user, gained, at)
}

/**
 * Leçons d'essai d'un invité, créditées au compte (inscription : le compte
 * est l'invité lui-même ; connexion : un compte existant).
 *
 * - chaque leçon d'essai réussie rapporte ses XP de réussite (10, +5 si le
 *   QCM qui l'a validée était parfait), à la date où elle a été faite ;
 * - une leçon que le compte avait déjà réussie ne rapporte rien (pas de
 *   XP comptés deux fois) ; les révisions faites en invité non plus ;
 * - série : seul aujourd'hui compte, si une leçon d'essai a été réussie
 *   aujourd'hui (fuseau du compte).
 *
 * À appeler AVANT de supprimer l'invité (ses essais partent avec lui).
 */
export async function creditGuestTrial(
  trx: TransactionClientContract,
  guestId: number,
  accountId: number
) {
  const account = await lockUser(trx, accountId)
  const attempts = await trx.rawQuery(
    `select lesson_id, finished_at, (result->>'score')::int as score
     from quiz_attempts
     where user_id = ? and finished_at is not null and (result->>'passed')::boolean
     order by finished_at, id`,
    [guestId]
  )
  const today = localDay(clock.now(), account.timezone)
  let gained = 0
  let activeToday = false
  for (const row of attempts.rows) {
    const day = localDay(row.finished_at, account.timezone)
    if (day === today) {
      activeToday = true
    }
    // Dans l'ordre : seul le premier essai réussi de chaque leçon rapporte
    // (l'index unique refuse les suivants, et une réussite déjà au compte)
    const event = {
      userId: account.id,
      source: 'lesson' as const,
      lessonId: row.lesson_id,
      amount: passXp(row.score),
    }
    gained += await insertXp(trx, event, day, row.finished_at)
  }
  await addXp(trx, account, gained)
  if (activeToday) {
    await recordActiveDay(trx, account, today)
  }
  return gained
}
