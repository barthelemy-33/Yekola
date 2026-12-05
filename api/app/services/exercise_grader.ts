import type { CssCheck, ExerciseCheck, HtmlCheck, JsCheck } from '#types/content'
import type LevelExercise from '#models/level_exercise'
import { runHtmlChecks } from '#services/exercises/html_checker'
import { runCssChecks } from '#services/exercises/css_checker'
import { jsSandbox, type SandboxResult } from '#services/exercises/js_sandbox'

export type CheckOutcome = { label: string; passed: boolean; hint?: string }

export type ExerciseGrade = {
  passed: boolean
  score: number
  passScore: number
  passedCount: number
  total: number
  results: CheckOutcome[]
  error: SandboxResult['error']
}

/**
 * Score et réussite (fonction pure) : score arrondi à l'entier inférieur,
 * réussite comparée sans arrondi (passées × 100 ≥ seuil × total).
 */
export function scoreExercise(checkResults: boolean[], passScore: number) {
  let passedCount = 0
  for (const passed of checkResults) {
    if (passed) {
      passedCount++
    }
  }
  const total = checkResults.length
  let score = 0
  if (total > 0) {
    score = Math.floor((passedCount * 100) / total)
  }
  const passed = total > 0 && passedCount * 100 >= passScore * total
  return { passed, score, passedCount, total }
}

/**
 * Exécute les vérifications d'un exercice sur le code d'un élève.
 * HTML et CSS sont seulement analysés ; le JS tourne dans le bac à sable.
 * Le résultat ne contient que les libellés (et l'indice des vérifications
 * ratées) : jamais les paramètres ni la solution.
 */
export async function gradeExercise(exercise: LevelExercise, code: string): Promise<ExerciseGrade> {
  const checks: ExerciseCheck[] = exercise.checks
  let checkResults: boolean[] = []
  let error: SandboxResult['error'] = null

  if (exercise.language === 'html') {
    checkResults = runHtmlChecks(code, checks as HtmlCheck[])
  } else if (exercise.language === 'css') {
    checkResults = runCssChecks(code, checks as CssCheck[])
  } else {
    const sandbox = await jsSandbox.run(code, checks as JsCheck[])
    checkResults = sandbox.results
    error = sandbox.error
  }

  const results: CheckOutcome[] = []
  let index = 0
  for (const check of checks) {
    const passed = checkResults[index] === true
    const outcome: CheckOutcome = { label: check.label, passed }
    if (!passed && check.hint) {
      outcome.hint = check.hint
    }
    results.push(outcome)
    index++
  }

  const score = scoreExercise(checkResults, exercise.passScore)
  return { ...score, passScore: exercise.passScore, results, error }
}
