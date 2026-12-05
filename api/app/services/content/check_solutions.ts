import type { CourseContent, CssCheck, HtmlCheck, JsCheck } from '#types/content'
import { runHtmlChecks } from '#services/exercises/html_checker'
import { runCssChecks } from '#services/exercises/css_checker'
import { jsSandbox } from '#services/exercises/js_sandbox'

/**
 * Contrôle du contenu : la solution de chaque exercice doit réussir 100 %
 * de ses vérifications. Détecte les vérifications mal écrites avant
 * qu'elles n'arrivent aux élèves. Renvoie la liste des erreurs.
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

      let results: boolean[] = []
      if (exercise.language === 'html') {
        results = runHtmlChecks(exercise.solution, exercise.checks as HtmlCheck[])
      } else if (exercise.language === 'css') {
        results = runCssChecks(exercise.solution, exercise.checks as CssCheck[])
      } else {
        const sandbox = await jsSandbox.run(exercise.solution, exercise.checks as JsCheck[])
        if (sandbox.error) {
          errors.push(`${where} : la solution provoque une erreur (${sandbox.error.message})`)
          continue
        }
        results = sandbox.results
      }

      let index = 0
      for (const check of exercise.checks) {
        if (results[index] !== true) {
          errors.push(`${where} : la solution ne passe pas la vérification « ${check.label} »`)
        }
        index++
      }
    }
  }
  return errors
}
