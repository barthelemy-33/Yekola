import type { CourseFile, LevelFile } from '#types/content'

/**
 * Aides pour écrire les fichiers de contenu : elles ne font rien à
 * l'exécution, mais TypeScript vérifie le format pendant l'écriture.
 */
export function defineCourse(course: CourseFile) {
  return course
}

export function defineLevel(level: LevelFile) {
  return level
}

export function defineCourseList(slugs: string[]) {
  return slugs
}
