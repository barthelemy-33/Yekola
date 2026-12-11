import Level from '#models/level'
import UserProgress from '#models/user_progress'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type { Difficulty, LessonKind, ValidationMethod } from '#types/content'

/*
|--------------------------------------------------------------------------
| Service de progression (étape 6) : source de vérité unique
|--------------------------------------------------------------------------
|
| Ne voit que la chaîne PUBLIÉE : niveaux publiés d'un cours publié, leçons
| publiées. Une leçon non publiée n'existe pas pour lui (ni cadenas, ni
| pourcentage, ni « suivante »).
|
| Règles (CLAUDE.md) :
| - un niveau est ouvert si tous les niveaux publiés avant lui sont validés ;
| - niveau verrouillé : leçons et exercice verrouillés ;
| - niveau ouvert, non validé : la 1re leçon est ouverte, la leçon N s'ouvre
|   quand le QCM de la leçon publiée précédente est réussi ;
| - niveau validé (terminé ou sauté) : toutes ses leçons sont ouvertes ;
| - une leçon déjà réussie reste toujours accessible ;
| - l'exercice est accessible dès que son niveau est ouvert.
|
*/

export type ItemStatus = 'locked' | 'open' | 'completed'
export type LevelStatus = 'locked' | 'open' | 'validated'

export type ProgressInput = {
  levels: {
    id: number
    difficulty: Difficulty
    title: string
    lessons: { id: number; title: string; kind: LessonKind }[]
    exercise: { id: number; title: string } | null
  }[]
  completedLessonIds: Set<number>
  completedExerciseIds: Set<number>
  validatedLevels: Map<number, ValidationMethod>
}

export type NextStep =
  | { type: 'lesson'; id: number; title: string }
  | { type: 'exercise'; id: number; title: string }
  | null

export type CourseProgress = {
  levels: {
    id: number
    difficulty: Difficulty
    title: string
    status: LevelStatus
    validationMethod: ValidationMethod | null
    lessons: { id: number; title: string; kind: LessonKind; status: ItemStatus }[]
    exercise: { id: number; title: string; status: ItemStatus } | null
  }[]
  percent: number
  next: NextStep
  courseCompleted: boolean
}

/**
 * Calcul pur de la progression (aucun accès à la base).
 */
export function computeCourseProgress(input: ProgressInput): CourseProgress {
  const levels: CourseProgress['levels'] = []
  let previousAllValidated = true
  let doneUnits = 0
  let totalUnits = 0

  for (const level of input.levels) {
    const validationMethod = input.validatedLevels.get(level.id) ?? null
    const validated = validationMethod !== null
    const open = previousAllValidated

    let status: LevelStatus = 'locked'
    if (validated) {
      status = 'validated'
    } else if (open) {
      status = 'open'
    }

    const lessons: CourseProgress['levels'][number]['lessons'] = []
    let previousCompleted = true
    for (const lesson of level.lessons) {
      const completed = input.completedLessonIds.has(lesson.id)
      let lessonStatus: ItemStatus = 'locked'
      if (completed) {
        lessonStatus = 'completed'
      } else if (status === 'validated') {
        lessonStatus = 'open'
      } else if (status === 'open' && previousCompleted) {
        lessonStatus = 'open'
      }
      lessons.push({ id: lesson.id, title: lesson.title, kind: lesson.kind, status: lessonStatus })
      previousCompleted = completed
    }

    let exercise: CourseProgress['levels'][number]['exercise'] = null
    if (level.exercise) {
      let exerciseStatus: ItemStatus = 'locked'
      if (input.completedExerciseIds.has(level.exercise.id)) {
        exerciseStatus = 'completed'
      } else if (status !== 'locked') {
        exerciseStatus = 'open'
      }
      exercise = { id: level.exercise.id, title: level.exercise.title, status: exerciseStatus }
    }

    // Pourcentage : leçons publiées + exercice ; un niveau validé compte entièrement
    let levelUnits = level.lessons.length
    if (level.exercise) {
      levelUnits++
    }
    totalUnits += levelUnits
    if (validated) {
      doneUnits += levelUnits
    } else {
      for (const lesson of lessons) {
        if (lesson.status === 'completed') {
          doneUnits++
        }
      }
      if (exercise && exercise.status === 'completed') {
        doneUnits++
      }
    }

    levels.push({
      id: level.id,
      difficulty: level.difficulty,
      title: level.title,
      status,
      validationMethod,
      lessons,
      exercise,
    })
    if (!validated) {
      previousAllValidated = false
    }
  }

  let percent = 0
  if (totalUnits > 0) {
    percent = Math.floor((doneUnits * 100) / totalUnits)
  }

  return { levels, percent, ...nextStep(levels) }
}

/**
 * « Étape suivante » : dans le niveau en cours (le premier non validé),
 * la première leçon ouverte non réussie, sinon son exercice.
 * Tous les niveaux validés : cours terminé.
 */
function nextStep(levels: CourseProgress['levels']) {
  for (const level of levels) {
    if (level.status === 'validated') {
      continue
    }
    for (const lesson of level.lessons) {
      if (lesson.status === 'open') {
        return {
          next: { type: 'lesson', id: lesson.id, title: lesson.title } as NextStep,
          courseCompleted: false,
        }
      }
    }
    if (level.exercise && level.exercise.status !== 'locked') {
      return {
        next: { type: 'exercise', id: level.exercise.id, title: level.exercise.title } as NextStep,
        courseCompleted: false,
      }
    }
    return { next: null as NextStep, courseCompleted: false }
  }
  return { next: null as NextStep, courseCompleted: levels.length > 0 }
}

/**
 * Statut d'une leçon dans une progression calculée (null si elle n'en fait
 * pas partie : non publiée, ou chaîne non publiée).
 */
export function lessonStatusIn(progress: CourseProgress, lessonId: number): ItemStatus | null {
  for (const level of progress.levels) {
    for (const lesson of level.lessons) {
      if (lesson.id === lessonId) {
        return lesson.status
      }
    }
  }
  return null
}

export function exerciseLevelIn(progress: CourseProgress, exerciseId: number) {
  for (const level of progress.levels) {
    if (level.exercise && level.exercise.id === exerciseId) {
      return level
    }
  }
  return null
}

/**
 * Charge la progression d'un utilisateur sur un cours, en un nombre fixe de
 * requêtes (niveaux, leçons, exercices, progression).
 * Sans utilisateur (visiteur, non-inscrit) : état d'un nouvel élève.
 */
type CourseStructure = {
  levels: ProgressInput['levels']
  lessonIds: number[]
  exerciseIds: number[]
  levelIds: number[]
}

/**
 * Structure publiée d'un cours (niveaux, leçons, exercices), sans progression.
 */
async function loadCourseStructure(courseId: number): Promise<CourseStructure> {
  const levels = await Level.query()
    .where('course_id', courseId)
    .where('is_published', true)
    .orderBy('position')
    .preload('lessons', (lessons) => lessons.where('is_published', true).orderBy('position'))
    .preload('exercise')

  const structure: CourseStructure = { levels: [], lessonIds: [], exerciseIds: [], levelIds: [] }
  for (const level of levels) {
    const lessons = []
    for (const lesson of level.lessons) {
      lessons.push({ id: lesson.id, title: lesson.title, kind: lesson.kind })
      structure.lessonIds.push(lesson.id)
    }
    let exercise = null
    if (level.exercise) {
      exercise = { id: level.exercise.id, title: level.exercise.title }
      structure.exerciseIds.push(level.exercise.id)
    }
    structure.levelIds.push(level.id)
    structure.levels.push({
      id: level.id,
      difficulty: level.difficulty,
      title: level.title,
      lessons,
      exercise,
    })
  }
  return structure
}

/**
 * Lignes de progression terminées des élèves donnés, sur ce cours.
 */
async function loadCompletedRows(
  structure: CourseStructure,
  userIds: number[],
  client?: TransactionClientContract
) {
  if (userIds.length === 0 || structure.levelIds.length === 0) {
    return []
  }
  return UserProgress.query({ client })
    .whereIn('user_id', userIds)
    .whereNotNull('completed_at')
    .where((query) => {
      query.whereIn('level_id', structure.levelIds)
      if (structure.lessonIds.length > 0) {
        query.orWhereIn('lesson_id', structure.lessonIds)
      }
      if (structure.exerciseIds.length > 0) {
        query.orWhereIn('level_exercise_id', structure.exerciseIds)
      }
    })
}

function emptyInput(structure: CourseStructure): ProgressInput {
  return {
    levels: structure.levels,
    completedLessonIds: new Set(),
    completedExerciseIds: new Set(),
    validatedLevels: new Map(),
  }
}

function addRow(input: ProgressInput, row: UserProgress) {
  if (row.lessonId !== null) {
    input.completedLessonIds.add(row.lessonId)
  }
  if (row.levelExerciseId !== null) {
    input.completedExerciseIds.add(row.levelExerciseId)
  }
  if (row.levelId !== null && row.validationMethod !== null) {
    input.validatedLevels.set(row.levelId, row.validationMethod)
  }
}

/**
 * `client` : transaction en cours, pour voir une progression pas encore validée
 * (fin d'un QCM : leçon suivante et leçon débloquée dans la même transaction).
 */
export async function loadCourseProgress(
  userId: number | null,
  courseId: number,
  client?: TransactionClientContract
) {
  const structure = await loadCourseStructure(courseId)
  const input = emptyInput(structure)
  if (userId !== null) {
    for (const row of await loadCompletedRows(structure, [userId], client)) {
      addRow(input, row)
    }
  }
  return computeCourseProgress(input)
}

/**
 * Progression de plusieurs élèves sur un même cours, en deux requêtes
 * (structure + lignes de progression), avec le même calcul que
 * loadCourseProgress. Utilisée par les statistiques admin.
 */
export async function loadCourseProgressForUsers(courseId: number, userIds: number[]) {
  const structure = await loadCourseStructure(courseId)
  const inputs = new Map<number, ProgressInput>()
  for (const userId of userIds) {
    inputs.set(userId, emptyInput(structure))
  }
  for (const row of await loadCompletedRows(structure, userIds)) {
    addRow(inputs.get(row.userId)!, row)
  }
  const result = new Map<number, CourseProgress>()
  for (const [userId, input] of inputs) {
    result.set(userId, computeCourseProgress(input))
  }
  return result
}

/**
 * Première leçon passée de « verrouillée » à ouverte entre deux états
 * (null si rien n'a été débloqué).
 */
export function unlockedLesson(before: CourseProgress, after: CourseProgress) {
  for (const level of after.levels) {
    for (const lesson of level.lessons) {
      if (lesson.status !== 'locked' && lessonStatusIn(before, lesson.id) === 'locked') {
        return { id: lesson.id, title: lesson.title }
      }
    }
  }
  return null
}

/**
 * Premier niveau passé de « verrouillé » à ouvert entre deux états
 * (null si aucun niveau n'a été débloqué).
 */
export function unlockedLevel(before: CourseProgress, after: CourseProgress) {
  const previous = new Map<number, LevelStatus>()
  for (const level of before.levels) {
    previous.set(level.id, level.status)
  }
  for (const level of after.levels) {
    if (level.status !== 'locked' && previous.get(level.id) === 'locked') {
      return { difficulty: level.difficulty, title: level.title }
    }
  }
  return null
}
