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

/*
|--------------------------------------------------------------------------
| Format des fichiers de contenu (content/<langue>/<cours>/…)
|--------------------------------------------------------------------------
|
| Les positions ne sont pas écrites : elles viennent de l'ordre des tableaux.
| Les slugs sont les identifiants stables utilisés par la synchronisation.
|
*/

export type StepContent = {
  type: StepType
  content: string
  code?: string
  codeLanguage?: CodeLanguage
}

export type OptionContent = {
  label: string
  /** Exactement une option correcte par question */
  correct?: boolean
}

export type QuestionContent = {
  question: string
  explanation?: string
  options: OptionContent[]
}

export type LessonContent = {
  slug: string
  kind: LessonKind
  title: string
  /** 80 par défaut */
  quizPassScore?: number
  steps: StepContent[]
  quiz: QuestionContent[]
}

export type ExerciseContent = {
  title: string
  instructions: string
  language: CodeLanguage
  starterCode?: string
  checks: ExerciseCheck[]
  solution: string
  /** 70 par défaut */
  passScore?: number
}

export type LevelContent = {
  difficulty: Difficulty
  title: string
  lessons: LessonContent[]
  exercise: ExerciseContent
}

export type CourseContent = {
  slug: string
  title: string
  description: string
  icon?: string
  levels: LevelContent[]
}

/**
 * content/<langue>/<cours>/course.ts : le slug vient du nom du dossier.
 */
export type CourseFile = Omit<CourseContent, 'slug' | 'levels'>

/**
 * content/<langue>/<cours>/<difficulté>.ts : la difficulté vient du nom du fichier.
 */
export type LevelFile = Omit<LevelContent, 'difficulty'>
