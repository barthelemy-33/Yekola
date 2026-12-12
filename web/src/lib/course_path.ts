import type { MessageKey } from '../i18n/types.ts'
import type { Vars } from './i18n.ts'
import type { ItemStatus, LessonKind, NextStep, PlanLevel } from './types.ts'

/**
 * Chemin d'un cours : de quoi dessiner les nœuds d'un niveau (calcul pur).
 */

/** Décalage horizontal des nœuds (px) : le chemin serpente sans sortir de l'écran. */
export const ZIGZAG = [0, 40, 64, 40, 0, -40, -64, -40]

export function zigzagOffset(index: number): number {
  return ZIGZAG[index % ZIGZAG.length] ?? 0
}

/** État affiché d'un nœud : « next » est la prochaine étape de l'élève. */
export type NodeState = 'completed' | 'next' | 'open' | 'locked'

export interface PathNode {
  /** Clé unique dans le cours (« lesson-12 », « exercise-3 »). */
  key: string
  type: 'lesson' | 'exercise'
  id: number
  title: string
  /** Type de leçon ; « exercise » pour l'exercice de fin de niveau. */
  kind: LessonKind | 'exercise'
  /** Numéro de la leçon dans le niveau (introduction et rappel non comptés), 0 sinon. */
  number: number
  state: NodeState
  /** Décalage horizontal en px. */
  offset: number
  /** Bulle au-dessus du nœud. */
  bubble: 'start' | 'continue' | 'test' | null
  /** Nombre d'étapes (0 pour l'exercice). */
  stepsCount: number
  /** Leçon déjà ouverte par l'élève. */
  started: boolean
}

function stateOf(status: ItemStatus, isNext: boolean): NodeState {
  if (isNext) {
    return 'next'
  }
  return status
}

function isNextStep(next: NextStep | null, type: 'lesson' | 'exercise', id: number): boolean {
  return next !== null && next.type === type && next.id === id
}

/** Nœuds d'un niveau, dans l'ordre : ses leçons, puis son exercice. */
export function levelNodes(level: PlanLevel, next: NextStep | null): PathNode[] {
  const nodes: PathNode[] = []
  let number = 0
  for (const lesson of level.lessons) {
    let lessonNumber = 0
    if (lesson.kind === 'lecon') {
      number++
      lessonNumber = number
    }
    const isNext = isNextStep(next, 'lesson', lesson.id)
    let bubble: PathNode['bubble'] = null
    if (isNext) {
      bubble = 'start'
      if (lesson.started) {
        bubble = 'continue'
      }
    }
    nodes.push({
      key: `lesson-${lesson.id}`,
      type: 'lesson',
      id: lesson.id,
      title: lesson.title,
      kind: lesson.kind,
      number: lessonNumber,
      state: stateOf(lesson.status, isNext),
      offset: zigzagOffset(nodes.length),
      bubble,
      stepsCount: lesson.stepsCount,
      started: lesson.started,
    })
  }
  const exercise = level.exercise
  if (exercise) {
    const isNext = isNextStep(next, 'exercise', exercise.id)
    // Saut de niveau : l'exercice du niveau en cours est toujours ouvert (un
    // exercice « open » n'existe que dans le niveau en cours : réussi, il est « completed »).
    let bubble: PathNode['bubble'] = null
    if (isNext || exercise.status === 'open') {
      bubble = 'test'
    }
    nodes.push({
      key: `exercise-${exercise.id}`,
      type: 'exercise',
      id: exercise.id,
      title: exercise.title,
      kind: 'exercise',
      number: 0,
      state: stateOf(exercise.status, isNext),
      offset: 0,
      bubble,
      stepsCount: 0,
      started: false,
    })
  }
  return nodes
}

type Translate = (key: MessageKey, vars?: Vars) => string

const LESSON_STATES: Record<NodeState, MessageKey> = {
  completed: 'path.state.lesson.completed',
  next: 'path.state.lesson.next',
  open: 'path.state.lesson.open',
  locked: 'path.state.lesson.locked',
}

const EXERCISE_STATES: Record<NodeState, MessageKey> = {
  completed: 'path.state.exercise.completed',
  next: 'path.state.exercise.next',
  open: 'path.state.exercise.open',
  locked: 'path.state.exercise.locked',
}

/** Type du nœud en clair : « Leçon 3 », « Introduction », « Exercice de fin de niveau ». */
export function nodeKindLabel(node: PathNode, t: Translate): string {
  if (node.kind === 'exercise') {
    return t('path.kind.exercise')
  }
  if (node.kind === 'intro') {
    return t('path.kind.intro')
  }
  if (node.kind === 'rappel') {
    return t('path.kind.rappel')
  }
  return t('path.kind.lecon', { n: node.number })
}

/** Nom lu par les lecteurs d'écran : « Leçon 3, Les titres, terminée ». */
export function nodeName(node: PathNode, t: Translate): string {
  let state = t(LESSON_STATES[node.state])
  if (node.type === 'exercise') {
    state = t(EXERCISE_STATES[node.state])
  }
  return `${nodeKindLabel(node, t)}, ${node.title}, ${state}`
}

/**
 * Invité : ce nœud demande un compte (cadenas « compte »).
 * - l'exercice de fin de niveau : jamais pour un invité ;
 * - une leçon pas encore ouverte, quand ses 2 leçons d'essai sont prises
 *   (les leçons déjà ouvertes restent pour réviser). Le serveur décide
 *   toujours : ceci n'évite que d'ouvrir une page refusée.
 */
export function needsAccount(
  node: PathNode,
  user: { isGuest: boolean; guestLessonsLeft: number | null } | null
): boolean {
  if (!user || !user.isGuest || node.state === 'locked') {
    return false
  }
  if (node.type === 'exercise') {
    return true
  }
  return user.guestLessonsLeft === 0 && node.state !== 'completed' && !node.started
}
