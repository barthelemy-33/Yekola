import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { DIFFICULTIES, type CourseContent, type CourseFile, type LevelFile } from '#types/content'

/**
 * Trouve un module de contenu : .ts en développement, .js après le build.
 */
function findModule(pathWithoutExtension: string) {
  for (const extension of ['.ts', '.js']) {
    const candidate = pathWithoutExtension + extension
    if (existsSync(candidate)) {
      return candidate
    }
  }
  return null
}

async function importDefault<T>(file: string): Promise<T> {
  const module = await import(pathToFileURL(file).href)
  return module.default as T
}

/**
 * Lit le contenu d'une langue depuis <dossier>/<langue>/ :
 * - courses.ts : liste ordonnée des slugs de cours à publier ;
 * - <slug>/course.ts : informations du cours ;
 * - <slug>/<difficulté>.ts : un fichier par niveau présent.
 *
 * Renvoie null si la langue n'a pas de fichier courses.ts.
 */
export async function loadContent(
  contentDir: string,
  language: string
): Promise<CourseContent[] | null> {
  const languageDir = join(contentDir, language)
  const listFile = findModule(join(languageDir, 'courses'))
  if (!listFile) {
    return null
  }

  const slugs = await importDefault<string[]>(listFile)
  const courses: CourseContent[] = []

  for (const slug of slugs) {
    const courseDir = join(languageDir, slug)
    const courseFile = findModule(join(courseDir, 'course'))
    if (!courseFile) {
      throw new Error(`${language}/${slug} : fichier course.ts introuvable (listé dans courses.ts)`)
    }
    const course = await importDefault<CourseFile>(courseFile)

    const content: CourseContent = { ...course, slug, levels: [] }
    for (const difficulty of DIFFICULTIES) {
      const levelFile = findModule(join(courseDir, difficulty))
      if (levelFile) {
        const level = await importDefault<LevelFile>(levelFile)
        content.levels.push({ ...level, difficulty })
      }
    }
    courses.push(content)
  }

  return courses
}
