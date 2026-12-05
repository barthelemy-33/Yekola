import Level from '#models/level'
import UserProgress from '#models/user_progress'
import type { ValidationMethod } from '#types/content'

export type LevelState = {
  open: boolean
  validated: boolean
  validationMethod: ValidationMethod | null
}

/**
 * État des niveaux PUBLIÉS d'un cours pour un utilisateur (voir CLAUDE.md) :
 * - un niveau est validé s'il a une ligne « niveau » dans user_progress ;
 * - un niveau est ouvert si tous les niveaux publiés avant lui sont validés.
 * Le premier niveau non validé est donc toujours ouvert : son exercice
 * permet le saut de niveau. Les sauts se font dans l'ordre.
 */
export async function levelStates(userId: number, courseId: number) {
  const levels = await Level.query()
    .where('course_id', courseId)
    .where('is_published', true)
    .orderBy('position')

  const levelIds: number[] = []
  for (const level of levels) {
    levelIds.push(level.id)
  }

  const validations = new Map<number, ValidationMethod | null>()
  if (levelIds.length > 0) {
    const rows = await UserProgress.query()
      .where('user_id', userId)
      .whereIn('level_id', levelIds)
      .whereNotNull('completed_at')
    for (const row of rows) {
      validations.set(row.levelId!, row.validationMethod)
    }
  }

  const states = new Map<number, LevelState>()
  let previousAllValidated = true
  for (const level of levels) {
    const validated = validations.has(level.id)
    let validationMethod: ValidationMethod | null = null
    if (validated) {
      validationMethod = validations.get(level.id) ?? null
    }
    states.set(level.id, { open: previousAllValidated, validated, validationMethod })
    if (!validated) {
      previousAllValidated = false
    }
  }
  return states
}
