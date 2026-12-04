import { LessonSchema } from '#database/schema'
import { belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import Level from '#models/level'
import LessonStep from '#models/lesson_step'
import QuizQuestion from '#models/quiz_question'

export default class Lesson extends LessonSchema {
  @belongsTo(() => Level)
  declare level: BelongsTo<typeof Level>

  @hasMany(() => LessonStep)
  declare steps: HasMany<typeof LessonStep>

  @hasMany(() => QuizQuestion)
  declare questions: HasMany<typeof QuizQuestion>
}
