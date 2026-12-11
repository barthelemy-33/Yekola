import { api } from './api.ts'
import type { Locale } from '../i18n/types.ts'
import type { CoursePlan, CourseSummary, Data, User } from './types.ts'

/**
 * Appels de l'API des cours. Un visiteur donne sa langue (?language=) ;
 * pour un élève connecté, l'API prend toujours la langue du compte.
 */
function languageQuery(user: User | null, locale: Locale): string {
  if (user) {
    return ''
  }
  return `?language=${locale}`
}

export async function fetchCourses(user: User | null, locale: Locale): Promise<CourseSummary[]> {
  const response = await api.get<Data<CourseSummary[]>>(`/courses${languageQuery(user, locale)}`)
  return response.data
}

export async function fetchPlan(
  slug: string,
  user: User | null,
  locale: Locale
): Promise<CoursePlan> {
  const path = `/courses/${encodeURIComponent(slug)}${languageQuery(user, locale)}`
  const response = await api.get<Data<CoursePlan>>(path)
  return response.data
}

/** « Je commence ce cours » (élève connecté seulement). */
export async function enroll(slug: string): Promise<void> {
  await api.post(`/courses/${encodeURIComponent(slug)}/enroll`)
}

/* ---------- « Mon cours » : le dernier cours ouvert, gardé sur l'appareil ---------- */

const CURRENT_COURSE_KEY = 'yekola-cours'

export function readCurrentCourse(): string | null {
  try {
    return window.localStorage.getItem(CURRENT_COURSE_KEY)
  } catch {
    return null
  }
}

export function storeCurrentCourse(slug: string) {
  try {
    window.localStorage.setItem(CURRENT_COURSE_KEY, slug)
  } catch {
    // Stockage refusé (navigation privée) : « Mon cours » prendra le premier cours suivi.
  }
}

/**
 * Cours à ouvrir dans « Mon cours » : le dernier ouvert sur l'appareil s'il
 * existe encore dans le catalogue, sinon le premier cours suivi, sinon aucun.
 */
export function pickCurrentCourse(stored: string | null, courses: CourseSummary[]): string | null {
  if (stored) {
    for (const course of courses) {
      if (course.slug === stored) {
        return stored
      }
    }
  }
  for (const course of courses) {
    if (course.enrolled) {
      return course.slug
    }
  }
  return null
}
