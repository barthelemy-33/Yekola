import { DateTime, IANAZone } from 'luxon'

/*
|--------------------------------------------------------------------------
| Série de jours : calculs purs (sans base de données)
|--------------------------------------------------------------------------
|
| Un « jour » est toujours celui de l'élève, dans son fuseau horaire, au
| moment où le serveur reçoit l'événement : le navigateur n'envoie jamais
| de date. Les jours sont des textes « AAAA-MM-JJ ».
|
*/

/** Objectifs de série proposés. */
export const STREAK_GOALS = [7, 14, 30] as const
export type StreakGoal = (typeof STREAK_GOALS)[number]

/** Fuseau par défaut (public visé : RDC). */
export const DEFAULT_TIMEZONE = 'Africa/Kinshasa'

/** Nom de fuseau IANA connu (« Africa/Lubumbashi », « UTC »…). */
export function isValidTimezone(name: string): boolean {
  return name.length > 0 && IANAZone.isValidZone(name)
}

/** Jour chez l'élève à l'instant `at`. */
export function localDay(at: Date, timezone: string): string {
  const day = DateTime.fromJSDate(at, { zone: timezone }).toISODate()
  if (day === null) {
    throw new Error(`Fuseau horaire inconnu : ${timezone}`)
  }
  return day
}

/** La veille d'un jour « AAAA-MM-JJ » (calendrier, sans fuseau). */
export function previousDay(day: string): string {
  const date = DateTime.fromISO(day, { zone: 'utc' })
  if (!date.isValid) {
    throw new Error(`Jour mal formé : ${day}`)
  }
  return date.minus({ days: 1 }).toISODate()!
}

export type StreakState = { count: number; best: number; lastDay: string | null }

/**
 * Série après un jour actif `today` :
 * - déjà actif aujourd'hui (ou jour plus ancien que le dernier, après un
 *   changement de fuseau) : rien ne change ;
 * - actif hier : la série continue (+1) ;
 * - sinon : elle repart à 1.
 */
export function streakAfter(
  state: StreakState,
  today: string
): StreakState & { extended: boolean } {
  if (state.lastDay !== null && state.lastDay >= today) {
    return { ...state, extended: false }
  }
  let count = 1
  if (state.lastDay === previousDay(today)) {
    count = state.count + 1
  }
  return { count, best: Math.max(state.best, count), lastDay: today, extended: true }
}

/**
 * Série affichée aujourd'hui : elle vaut 0 si le dernier jour actif est
 * avant hier (série cassée). `doneToday` : l'élève a déjà fait sa journée.
 * Un dernier jour « dans le futur » (l'élève a changé de fuseau vers
 * l'ouest) compte comme aujourd'hui.
 */
export function visibleStreak(state: StreakState, today: string) {
  if (state.lastDay === null || state.lastDay < previousDay(today)) {
    return { count: 0, best: state.best, doneToday: false }
  }
  return { count: state.count, best: state.best, doneToday: state.lastDay >= today }
}

/** Un élève ne change de fuseau qu'une fois par 24 h (sinon, il pourrait gagner des jours). */
export const TIMEZONE_CHANGE_HOURS = 24

/**
 * Fuseau à enregistrer, ou null pour garder l'actuel : rien de demandé,
 * le même fuseau, ou un changement trop récent (moins de 24 h).
 */
export function timezoneToApply(
  current: { timezone: string; changedAt: Date | null },
  wanted: string | undefined,
  now: Date
): string | null {
  if (wanted === undefined || wanted === current.timezone) {
    return null
  }
  if (current.changedAt !== null) {
    const hours = (now.getTime() - current.changedAt.getTime()) / 3_600_000
    if (hours < TIMEZONE_CHANGE_HOURS) {
      return null
    }
  }
  return wanted
}
