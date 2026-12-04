import { QuizOptionSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import QuizQuestion from '#models/quiz_question'

/**
 * ⚠️ `isCorrect` n'est jamais sérialisé (voir database/schema_rules.ts) :
 * la correction se fait uniquement côté serveur.
 */
export default class QuizOption extends QuizOptionSchema {
  @belongsTo(() => QuizQuestion, { foreignKey: 'questionId' })
  declare question: BelongsTo<typeof QuizQuestion>
}
