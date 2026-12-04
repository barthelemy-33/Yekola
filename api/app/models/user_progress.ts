import { UserProgressSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import Lesson from '#models/lesson'
import Level from '#models/level'
import LevelExercise from '#models/level_exercise'

/**
 * Une ligne vise exactement une cible : une leçon, un exercice ou un niveau
 * (contrainte en base). `validationMethod` n'existe que pour un niveau.
 */
export default class UserProgress extends UserProgressSchema {
  static table = 'user_progress'

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Lesson)
  declare lesson: BelongsTo<typeof Lesson>

  @belongsTo(() => LevelExercise)
  declare levelExercise: BelongsTo<typeof LevelExercise>

  @belongsTo(() => Level)
  declare level: BelongsTo<typeof Level>
}
