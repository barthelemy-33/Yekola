/**
 * Valeurs autorisées par les contraintes CHECK de la base.
 * Les tableaux servent aussi aux validations (validateContent…).
 */
export const LANGUAGES = ['fr', 'en'] as const
export type Language = (typeof LANGUAGES)[number]

export const DIFFICULTIES = ['debutant', 'intermediaire', 'difficile'] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

export const LESSON_KINDS = ['intro', 'rappel', 'lecon'] as const
export type LessonKind = (typeof LESSON_KINDS)[number]

export const STEP_TYPES = ['explication', 'exemple'] as const
export type StepType = (typeof STEP_TYPES)[number]

export const CODE_LANGUAGES = ['html', 'css', 'js'] as const
export type CodeLanguage = (typeof CODE_LANGUAGES)[number]

export const VALIDATION_METHODS = ['termine', 'saute_par_test'] as const
export type ValidationMethod = (typeof VALIDATION_METHODS)[number]

/**
 * Une vérification automatique d'un exercice de fin de niveau.
 * `kind` désigne le type de vérification ; ses paramètres sont les autres
 * champs. Le catalogue précis des `kind` sera défini avec la vérification
 * des exercices (étape 5).
 */
export type ExerciseCheck = {
  label: string
  kind: string
  [param: string]: unknown
}
