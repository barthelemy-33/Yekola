import db from '@adonisjs/lucid/services/db'
import {
  coursesAndDropOffs,
  mostFailedQuizzes,
  mostMissedQuestions,
  signupsPerWeek,
  guestStats,
  RANKING_MIN_ATTEMPTS,
} from '#services/admin_stats'
import {
  ONBOARDING_DAILY_MINUTES,
  ONBOARDING_EXPERIENCES,
  ONBOARDING_GOALS,
  ONBOARDING_SOURCES,
} from '#types/onboarding'

type AnswerDistribution = {
  counts: Record<string, number>
  notAnswered: number
}

/**
 * Répartition des réponses à une question d'onboarding.
 * Toutes les valeurs possibles apparaissent (à 0 si personne ne l'a choisie) ;
 * les réponses vides (question passée ou onboarding pas encore vu) sont
 * comptées à part dans notAnswered.
 */
async function distribution(
  column: string,
  values: readonly (string | number)[]
): Promise<AnswerDistribution> {
  const result: AnswerDistribution = { counts: {}, notAnswered: 0 }
  for (const value of values) {
    result.counts[String(value)] = 0
  }

  const rows = await db
    .from('users')
    .where('is_guest', false)
    .select(column)
    .count('* as total')
    .groupBy(column)
  for (const row of rows) {
    const value = row[column]
    if (value === null) {
      result.notAnswered = Number(row.total)
    } else {
      result.counts[String(value)] = Number(row.total)
    }
  }
  return result
}

/**
 * Statistiques du tableau de bord admin. Les chiffres des élèves (comptes,
 * inscriptions, onboarding, cours) excluent les invités, comptés à part
 * dans `guests`. Les stats de QCM et de questions les comprennent.
 *
 * ⚠️ Uniquement des chiffres agrégés : jamais d'email, de nom ni
 * d'identifiant d'utilisateur dans la réponse.
 */
export default class AdminStatsController {
  async show() {
    const totals = await db
      .from('users')
      .select(
        db.raw('count(*)::int as total'),
        db.raw("count(*) filter (where created_at >= now() - interval '7 days')::int as last7"),
        db.raw("count(*) filter (where created_at >= now() - interval '30 days')::int as last30"),
        db.raw('count(onboarding_completed_at)::int as onboarding_completed')
      )
      .where('is_guest', false)
      .first()

    /**
     * Inscriptions par jour sur les 30 derniers jours (aujourd'hui compris),
     * avec 0 pour les jours sans inscription.
     */
    const perDay = await db.rawQuery(`
      select to_char(days.day, 'YYYY-MM-DD') as date, count(users.id)::int as count
      from generate_series(current_date - 29, current_date, interval '1 day') as days(day)
      left join users on users.created_at::date = days.day::date and not users.is_guest
      group by days.day
      order by days.day
    `)

    const signupsPerDay: { date: string; count: number }[] = []
    for (const row of perDay.rows) {
      signupsPerDay.push({ date: row.date, count: row.count })
    }

    return {
      data: {
        users: {
          total: totals.total,
          newLast7Days: totals.last7,
          newLast30Days: totals.last30,
          onboardingCompleted: totals.onboarding_completed,
        },
        signupsPerDay,
        signupsPerWeek: await signupsPerWeek(),
        guests: await guestStats(),
        ...(await coursesAndDropOffs()),
        failedQuizzes: await mostFailedQuizzes(),
        missedQuestions: await mostMissedQuestions(),
        rankingMinAttempts: RANKING_MIN_ATTEMPTS,
        onboarding: {
          goal: await distribution('onboarding_goal', ONBOARDING_GOALS),
          experience: await distribution('onboarding_experience', ONBOARDING_EXPERIENCES),
          dailyMinutes: await distribution('onboarding_daily_minutes', ONBOARDING_DAILY_MINUTES),
          source: await distribution('onboarding_source', ONBOARDING_SOURCES),
        },
      },
    }
  }
}
