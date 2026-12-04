import { LevelExerciseSchema } from '#database/schema'
import { belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { ExerciseCheck } from '#types/content'
import Level from '#models/level'

/**
 * ⚠️ `checks` et `solution` ne sont jamais sérialisés : ils ne doivent
 * jamais être envoyés au navigateur.
 */
export default class LevelExercise extends LevelExerciseSchema {
  /**
   * Le pilote pg enverrait un tableau JS comme un tableau PostgreSQL :
   * on le convertit en JSON pour la colonne jsonb.
   */
  @column({
    serializeAs: null,
    prepare: (value: ExerciseCheck[]) => JSON.stringify(value),
  })
  declare checks: ExerciseCheck[]

  @belongsTo(() => Level)
  declare level: BelongsTo<typeof Level>
}
