import { DateTime } from 'luxon'
import type User from '#models/user'
import { clock } from '#services/clock'
import { timezoneToApply } from '#services/streaks'

/**
 * Fuseau horaire envoyé par le navigateur : appliqué au modèle (sans
 * l'enregistrer), sauf s'il ne change rien ou si le dernier changement a
 * moins de 24 h (voir timezoneToApply).
 */
export function applyTimezone(user: User, wanted: string | undefined) {
  const now = clock.now()
  let changedAt: Date | null = null
  if (user.timezoneChangedAt) {
    changedAt = user.timezoneChangedAt.toJSDate()
  }
  const next = timezoneToApply({ timezone: user.timezone, changedAt }, wanted, now)
  if (next !== null) {
    user.timezone = next
    user.timezoneChangedAt = DateTime.fromJSDate(now)
  }
}
