import { LessonStepSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Lesson from '#models/lesson'

export default class LessonStep extends LessonStepSchema {
  @belongsTo(() => Lesson)
  declare lesson: BelongsTo<typeof Lesson>
}
