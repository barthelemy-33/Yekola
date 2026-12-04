import { LevelSchema } from '#database/schema'
import { belongsTo, hasMany, hasOne } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany, HasOne } from '@adonisjs/lucid/types/relations'
import Course from '#models/course'
import Lesson from '#models/lesson'
import LevelExercise from '#models/level_exercise'

export default class Level extends LevelSchema {
  @belongsTo(() => Course)
  declare course: BelongsTo<typeof Course>

  @hasMany(() => Lesson)
  declare lessons: HasMany<typeof Lesson>

  @hasOne(() => LevelExercise)
  declare exercise: HasOne<typeof LevelExercise>
}
