import type { TransactionClientContract } from '@adonisjs/lucid/types/database'

/**
 * Ajoute une correction de QCM aux compteurs par question, en une seule
 * requête atomique (INSERT … ON CONFLICT … DO UPDATE) : deux corrections
 * simultanées ne peuvent pas se marcher dessus. Aucun identifiant d'élève.
 */
export async function recordQuestionStats(
  trx: TransactionClientContract,
  results: { questionId: number; correct: boolean }[]
) {
  if (results.length === 0) {
    return
  }
  const placeholders: string[] = []
  const bindings: (number | Date)[] = []
  const now = new Date()
  for (const result of results) {
    placeholders.push('(?, 1, ?, ?)')
    let wrong = 1
    if (result.correct) {
      wrong = 0
    }
    bindings.push(result.questionId, wrong, now)
  }
  await trx.rawQuery(
    `insert into quiz_question_stats (quiz_question_id, attempts, wrong, updated_at)
     values ${placeholders.join(', ')}
     on conflict (quiz_question_id) do update set
       attempts = quiz_question_stats.attempts + excluded.attempts,
       wrong = quiz_question_stats.wrong + excluded.wrong,
       updated_at = excluded.updated_at`,
    bindings
  )
}
