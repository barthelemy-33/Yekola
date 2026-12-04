import { CourseSchema } from '#database/schema'
import { hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import Level from '#models/level'
import Enrollment from '#models/enrollment'

export default class Course extends CourseSchema {
  @hasMany(() => Level)
  declare levels: HasMany<typeof Level>

  @hasMany(() => Enrollment)
  declare enrollments: HasMany<typeof Enrollment>
}
