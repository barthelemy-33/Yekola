import { QuizQuestionSchema } from '#database/schema'
import { belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import Lesson from '#models/lesson'
import QuizOption from '#models/quiz_option'

export default class QuizQuestion extends QuizQuestionSchema {
  @belongsTo(() => Lesson)
  declare lesson: BelongsTo<typeof Lesson>

  @hasMany(() => QuizOption, { foreignKey: 'questionId' })
  declare options: HasMany<typeof QuizOption>
}
