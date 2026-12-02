import db from '@adonisjs/lucid/services/db'

/**
 * Statistiques du tableau de bord admin.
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
      .first()

    /**
     * Inscriptions par jour sur les 30 derniers jours (aujourd'hui compris),
     * avec 0 pour les jours sans inscription.
     */
    const perDay = await db.rawQuery(`
      select to_char(days.day, 'YYYY-MM-DD') as date, count(users.id)::int as count
      from generate_series(current_date - 29, current_date, interval '1 day') as days(day)
      left join users on users.created_at::date = days.day::date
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
      },
    }
  }
}
