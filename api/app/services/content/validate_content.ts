import {
  CODE_LANGUAGES,
  COURSE_CATEGORIES,
  EXERCISE_TYPES,
  DIFFICULTIES,
  LANGUAGES,
  LESSON_KINDS,
  STEP_TYPES,
  type CourseContent,
  type LessonContent,
  type LevelContent,
} from '#types/content'

import { validateCheck } from '#services/content/validate_checks'
import { countPreviewMatches } from '#services/exercises/html_checker'

/**
 * Avec le seuil de 80 %, il faut au moins 5 questions pour tolérer une erreur
 * (2 à 4 questions exigeraient un sans-faute).
 */
export const MIN_QUIZ_QUESTIONS = 5

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

export class ContentValidationError extends Error {
  constructor(public errors: string[]) {
    super(`Contenu invalide :\n- ${errors.join('\n- ')}`)
  }
}

function isOneOf(list: readonly string[], value: unknown) {
  return typeof value === 'string' && list.includes(value)
}

function isBlank(value: unknown) {
  return typeof value !== 'string' || value.trim() === ''
}

function checkScore(errors: string[], where: string, name: string, value: number | undefined) {
  if (value === undefined) {
    return
  }
  if (!Number.isInteger(value) || value < 0 || value > 100) {
    errors.push(`${where} : ${name} doit être un entier entre 0 et 100`)
  }
}

/**
 * Vérifie un jeu de contenu avant qu'il n'entre en base.
 * Utilisée par le seeder ET par content:sync : un contenu invalide ne peut
 * entrer en base par aucun des deux chemins.
 *
 * Lève une ContentValidationError qui liste TOUTES les erreurs trouvées.
 */
export function validateContent(language: string, courses: CourseContent[]) {
  const errors: string[] = []

  if (!isOneOf(LANGUAGES, language)) {
    errors.push(`langue « ${language} » inconnue (attendu : ${LANGUAGES.join(', ')})`)
  }

  const courseSlugs = new Set<string>()
  for (const course of courses) {
    const where = `${language}/${course.slug}`

    if (!SLUG_PATTERN.test(course.slug)) {
      errors.push(`${where} : slug de cours invalide (minuscules, chiffres et tirets)`)
    }
    if (courseSlugs.has(course.slug)) {
      errors.push(`${where} : slug de cours en double`)
    }
    courseSlugs.add(course.slug)

    if (isBlank(course.title)) {
      errors.push(`${where} : titre manquant`)
    }
    if (course.category !== undefined && !isOneOf(COURSE_CATEGORIES, course.category)) {
      errors.push(`${where} : catégorie inconnue (attendu : ${COURSE_CATEGORIES.join(', ')})`)
    }
    if (course.levels.length === 0) {
      errors.push(`${where} : le cours n'a aucun niveau`)
    }

    const difficulties = new Set<string>()
    for (const level of course.levels) {
      if (difficulties.has(level.difficulty)) {
        errors.push(`${where} : niveau « ${level.difficulty} » en double`)
      }
      difficulties.add(level.difficulty)
      validateLevel(errors, `${where}/${level.difficulty}`, level)
    }
  }

  if (errors.length > 0) {
    throw new ContentValidationError(errors)
  }
}

function validateLevel(errors: string[], where: string, level: LevelContent) {
  if (!isOneOf(DIFFICULTIES, level.difficulty)) {
    errors.push(`${where} : difficulté inconnue (attendu : ${DIFFICULTIES.join(', ')})`)
  }
  if (isBlank(level.title)) {
    errors.push(`${where} : titre manquant`)
  }

  if (level.lessons.length === 0) {
    errors.push(`${where} : le niveau n'a aucune leçon`)
  } else {
    // Le niveau débutant commence par l'introduction, les autres par un rappel
    let expectedFirstKind = 'rappel'
    if (level.difficulty === 'debutant') {
      expectedFirstKind = 'intro'
    }
    if (level.lessons[0].kind !== expectedFirstKind) {
      errors.push(`${where} : la première leçon doit être de type « ${expectedFirstKind} »`)
    }
  }

  const lessonSlugs = new Set<string>()
  for (const lesson of level.lessons) {
    if (lessonSlugs.has(lesson.slug)) {
      errors.push(`${where}/${lesson.slug} : slug de leçon en double dans le niveau`)
    }
    lessonSlugs.add(lesson.slug)
    validateLesson(errors, `${where}/${lesson.slug}`, lesson)
  }

  const exercise = level.exercise
  const exerciseWhere = `${where}/exercice`
  if (!exercise) {
    errors.push(`${where} : exercice de fin de niveau manquant`)
    return
  }
  if (exercise.type !== undefined && !isOneOf(EXERCISE_TYPES, exercise.type)) {
    errors.push(
      `${exerciseWhere} : type d'exercice inconnu (attendu : ${EXERCISE_TYPES.join(', ')})`
    )
  }
  if (isBlank(exercise.title) || isBlank(exercise.instructions)) {
    errors.push(`${exerciseWhere} : titre ou consigne manquant`)
  }
  if (!isOneOf(CODE_LANGUAGES, exercise.language)) {
    errors.push(`${exerciseWhere} : langage inconnu (attendu : ${CODE_LANGUAGES.join(', ')})`)
  }
  if (isBlank(exercise.solution)) {
    errors.push(`${exerciseWhere} : solution manquante`)
  }
  checkScore(errors, exerciseWhere, 'passScore', exercise.passScore)
  if (exercise.checks.length === 0) {
    errors.push(`${exerciseWhere} : aucune vérification automatique`)
  }
  if (exercise.previewHtml !== undefined && exercise.language !== 'css') {
    errors.push(`${exerciseWhere} : previewHtml est réservé aux exercices CSS`)
  }
  if (!isOneOf(CODE_LANGUAGES, exercise.language)) {
    return
  }
  let checkIndex = 0
  for (const check of exercise.checks) {
    checkIndex++
    validateCheck(
      errors,
      `${exerciseWhere} : vérification ${checkIndex}`,
      exercise.language,
      check as unknown as Record<string, unknown>
    )
  }

  // Exercice CSS : chaque sélecteur vérifié vise au moins un élément de l'aperçu
  if (exercise.language === 'css') {
    if (isBlank(exercise.previewHtml)) {
      errors.push(`${exerciseWhere} : previewHtml manquant (page d'aperçu d'un exercice CSS)`)
      return
    }
    checkIndex = 0
    for (const check of exercise.checks) {
      checkIndex++
      if (!('selector' in check) || isBlank(check.selector)) {
        continue
      }
      const matches = countPreviewMatches(String(exercise.previewHtml), check.selector)
      if (matches === null) {
        errors.push(
          `${exerciseWhere} : vérification ${checkIndex} : sélecteur « ${check.selector} » impossible à chercher dans la page d'aperçu`
        )
      } else if (matches === 0) {
        errors.push(
          `${exerciseWhere} : vérification ${checkIndex} : le sélecteur « ${check.selector} » ne vise aucun élément de la page d'aperçu`
        )
      }
    }
  }
}

function validateLesson(errors: string[], where: string, lesson: LessonContent) {
  if (!SLUG_PATTERN.test(lesson.slug)) {
    errors.push(`${where} : slug de leçon invalide (minuscules, chiffres et tirets)`)
  }
  if (!isOneOf(LESSON_KINDS, lesson.kind)) {
    errors.push(`${where} : type de leçon inconnu (attendu : ${LESSON_KINDS.join(', ')})`)
  }
  if (isBlank(lesson.title)) {
    errors.push(`${where} : titre manquant`)
  }
  checkScore(errors, where, 'quizPassScore', lesson.quizPassScore)

  if (lesson.steps.length === 0) {
    errors.push(`${where} : la leçon n'a aucune étape`)
  }
  let stepIndex = 0
  for (const step of lesson.steps) {
    stepIndex++
    if (!isOneOf(STEP_TYPES, step.type)) {
      errors.push(
        `${where} : étape ${stepIndex}, type inconnu (attendu : ${STEP_TYPES.join(', ')})`
      )
    }
    if (isBlank(step.content)) {
      errors.push(`${where} : étape ${stepIndex}, texte manquant`)
    }
    if (step.codeLanguage !== undefined && !isOneOf(CODE_LANGUAGES, step.codeLanguage)) {
      errors.push(`${where} : étape ${stepIndex}, langage de code inconnu`)
    }
  }

  // Chaque leçon (intro et rappel compris) se termine par un QCM
  if (lesson.quiz.length === 0) {
    errors.push(`${where} : la leçon n'a pas de QCM`)
  } else if (lesson.quiz.length < MIN_QUIZ_QUESTIONS) {
    errors.push(
      `${where} : le QCM a ${lesson.quiz.length} question(s), il en faut au moins ${MIN_QUIZ_QUESTIONS}`
    )
  }
  let questionIndex = 0
  for (const question of lesson.quiz) {
    questionIndex++
    const questionWhere = `${where} : question ${questionIndex}`
    if (isBlank(question.question)) {
      errors.push(`${questionWhere}, énoncé manquant`)
    }
    if (question.options.length < 2) {
      errors.push(`${questionWhere}, il faut au moins 2 réponses`)
    }
    let correctCount = 0
    for (const option of question.options) {
      if (isBlank(option.label)) {
        errors.push(`${questionWhere}, une réponse est vide`)
      }
      if (option.correct === true) {
        correctCount++
      }
    }
    if (correctCount === 0) {
      errors.push(`${questionWhere}, aucune bonne réponse`)
    }
    if (correctCount > 1) {
      errors.push(`${questionWhere}, ${correctCount} bonnes réponses (une seule autorisée)`)
    }
  }
}
