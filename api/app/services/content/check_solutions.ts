import type { CourseContent, CssCheck, ExerciseContent, HtmlCheck, JsCheck } from '#types/content'
import { runHtmlChecks } from '#services/exercises/html_checker'
import { runCssChecks } from '#services/exercises/css_checker'
import { jsSandbox } from '#services/exercises/js_sandbox'
import { scoreExercise } from '#services/exercise_grader'

/**
 * Lance les vérifications d'un exercice sur un code.
 * `error` n'est rempli que pour le JS (erreur d'exécution).
 */
async function runChecks(exercise: ExerciseContent, code: string) {
  if (exercise.language === 'html') {
    return { results: runHtmlChecks(code, exercise.checks as HtmlCheck[]), error: null }
  }
  if (exercise.language === 'css') {
    return { results: runCssChecks(code, exercise.checks as CssCheck[]), error: null }
  }
  const sandbox = await jsSandbox.run(code, exercise.checks as JsCheck[])
  let error: string | null = null
  if (sandbox.error) {
    error = sandbox.error.message
  }
  return { results: sandbox.results, error }
}

/**
 * Contrôle des exercices, avant toute écriture en base :
 * - la solution doit réussir 100 % des vérifications (détecte les
 *   vérifications mal écrites) ;
 * - le code de départ ne doit PAS réussir l'exercice (score sous le seuil) :
 *   sinon l'élève le validerait sans rien écrire.
 * Renvoie la liste des erreurs.
 */
export async function checkSolutions(language: string, courses: CourseContent[]) {
  const errors: string[] = []
  for (const course of courses) {
    for (const level of course.levels) {
      const exercise = level.exercise
      if (!exercise) {
        continue
      }
      const where = `${language}/${course.slug}/${level.difficulty}/exercice`

      const solution = await runChecks(exercise, exercise.solution)
      if (solution.error) {
        errors.push(`${where} : la solution provoque une erreur (${solution.error})`)
      } else {
        let index = 0
        for (const check of exercise.checks) {
          if (solution.results[index] !== true) {
            errors.push(`${where} : la solution ne passe pas la vérification « ${check.label} »`)
          }
          index++
        }
      }

      // Même valeurs par défaut que la synchronisation : '' et 70 %
      let passScore = 70
      if (exercise.passScore !== undefined) {
        passScore = exercise.passScore
      }
      const starter = await runChecks(exercise, exercise.starterCode ?? '')
      const starterScore = scoreExercise(starter.results, passScore)
      if (starterScore.passed) {
        errors.push(
          `${where} : le code de départ réussit déjà l'exercice ` +
            `(${starterScore.score} %, seuil ${passScore} %)`
        )
      }
    }
  }
  return errors
}
