/**
 * Valeurs autorisées par les contraintes CHECK de la base.
 * Les tableaux servent aussi aux validations (validateContent…).
 */
export const LANGUAGES = ['fr', 'en'] as const
export type Language = (typeof LANGUAGES)[number]

/**
 * Yekola enseigne le numérique : chaque cours a une catégorie.
 * Le MVP ne contient que des cours de programmation (développement web).
 */
export const COURSE_CATEGORIES = ['programmation', 'bureautique'] as const
export type CourseCategory = (typeof COURSE_CATEGORIES)[number]

/**
 * Type d'exercice de fin de niveau : seulement « code » pour l'instant.
 */
export const EXERCISE_TYPES = ['code'] as const
export type ExerciseType = (typeof EXERCISE_TYPES)[number]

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
 * Valeurs JSON autorisées dans les paramètres des vérifications JS.
 */
export type JsonValue =
  string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }

/**
 * Vérifications automatiques d'un exercice de fin de niveau (format définitif).
 * - `label` : texte montré à l'élève (le SEUL élément envoyé au navigateur) ;
 * - `hint` : indice facultatif, montré si la vérification échoue ;
 * - les autres champs sont les paramètres, jamais envoyés au navigateur.
 *
 * Un exercice HTML n'utilise que des vérifications html_*, un exercice CSS
 * que des css_*, un exercice JS que des js_*.
 */
type CheckBase = { label: string; hint?: string }

export type HtmlCheck =
  | (CheckBase & { kind: 'html_element_exists'; selector: string })
  | (CheckBase & { kind: 'html_element_count'; selector: string; min?: number; max?: number })
  | (CheckBase & {
      kind: 'html_element_text'
      selector: string
      text: string
      /** 'contains' par défaut ; casse et espaces ignorés */
      match?: 'contains' | 'equals'
    })
  | (CheckBase & { kind: 'html_attribute'; selector: string; attribute: string; value?: string })

/**
 * `media` (facultatif) : la vérification ne regarde que les règles écrites
 * dans ce `@media` (ex. '(min-width: 768px)'). Sans `media`, seules comptent
 * les règles écrites hors de tout `@media`.
 */
type CssCheckBase = CheckBase & { media?: string }

export type CssCheck =
  | (CssCheckBase & { kind: 'css_rule_exists'; selector: string })
  | (CssCheckBase & {
      kind: 'css_property'
      selector: string
      property: string
      /** Valeurs acceptées (ex. ['red', '#ff0000', '#f00']) ; absent = propriété présente */
      values?: string[]
    })

export type JsCheck =
  | (CheckBase & {
      kind: 'js_function_returns'
      function: string
      args: JsonValue[]
      expected: JsonValue
    })
  | (CheckBase & { kind: 'js_variable_equals'; variable: string; expected: JsonValue })
  | (CheckBase & { kind: 'js_console_output'; lines: string[] })

export type ExerciseCheck = HtmlCheck | CssCheck | JsCheck

export const CHECK_KINDS_BY_LANGUAGE: Record<CodeLanguage, readonly string[]> = {
  html: ['html_element_exists', 'html_element_count', 'html_element_text', 'html_attribute'],
  css: ['css_rule_exists', 'css_property'],
  js: ['js_function_returns', 'js_variable_equals', 'js_console_output'],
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
  /** 'code' par défaut */
  type?: ExerciseType
  title: string
  instructions: string
  language: CodeLanguage
  starterCode?: string
  /** Exercices CSS uniquement : HTML fixe sur lequel s'applique le CSS de l'élève (aperçu) */
  previewHtml?: string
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
  /** 'programmation' par défaut */
  category?: CourseCategory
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
