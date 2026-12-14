import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import { loadCourseProgressForUsers } from '#services/course_progress'

/**
 * Statistiques du tableau de bord admin : uniquement des chiffres agrégés,
 * jamais de nom, d'email ni d'identifiant d'élève.
 */

/** Un élève inscrit qui n'a rien fait depuis ce nombre de jours a « abandonné ». */
export const DROP_OFF_DAYS = 14

const TOP = 10

/**
 * Classements des QCM et des questions : seulement à partir de ce nombre
 * d'essais, pour qu'un 1 sur 1 raté (100 %) ne passe pas devant tout le reste.
 */
export const RANKING_MIN_ATTEMPTS = 10

function percent(part: number, total: number) {
  if (total === 0) {
    return 0
  }
  return Math.round((part * 100) / total)
}

/**
 * Inscriptions par semaine (lundi), sur les 12 dernières semaines.
 */
export async function signupsPerWeek() {
  const result = await db.rawQuery(`
    select to_char(weeks.week, 'YYYY-MM-DD') as week, count(users.id)::int as count
    from generate_series(
      date_trunc('week', current_date) - interval '11 weeks',
      date_trunc('week', current_date),
      interval '1 week'
    ) as weeks(week)
    left join users on date_trunc('week', users.created_at) = weeks.week and not users.is_guest
    group by weeks.week
    order by weeks.week
  `)
  const weeks: { week: string; count: number }[] = []
  for (const row of result.rows) {
    weeks.push({ week: row.week, count: row.count })
  }
  return weeks
}

type DropOff = {
  course: string
  language: string
  type: 'lesson' | 'exercise'
  title: string
  learners: number
}

/**
 * Par cours publié : inscrits, progression moyenne (même calcul que le
 * service de progression), élèves qui ont terminé. Et les abandons : pour
 * chaque élève inactif depuis DROP_OFF_DAYS jours qui n'a pas terminé, son
 * « étape suivante » est l'endroit où il s'est arrêté.
 */
export async function coursesAndDropOffs() {
  const courses = await db
    .from('courses')
    .select('id', 'slug', 'language', 'title')
    .where('is_published', true)
    .orderBy('language')
    .orderBy('position')

  const inactiveSince = DateTime.now().minus({ days: DROP_OFF_DAYS }).toJSDate()
  const perCourse = []
  const dropOffs = new Map<string, DropOff>()
  let inactiveLearners = 0

  for (const course of courses) {
    const enrollments = await db
      .from('enrollments')
      .select('enrollments.user_id', 'enrollments.last_activity_at')
      .join('users', 'users.id', 'enrollments.user_id')
      .where('enrollments.course_id', course.id)
      // Les invités sont comptés à part (guestStats)
      .where('users.is_guest', false)
    const userIds: number[] = []
    for (const enrollment of enrollments) {
      userIds.push(enrollment.user_id)
    }
    const progress = await loadCourseProgressForUsers(course.id, userIds)

    let percentSum = 0
    let completed = 0
    for (const enrollment of enrollments) {
      const learner = progress.get(enrollment.user_id)!
      percentSum += learner.percent
      if (learner.courseCompleted) {
        completed++
        continue
      }
      if (enrollment.last_activity_at >= inactiveSince || learner.next === null) {
        continue
      }
      inactiveLearners++
      const key = `${course.id}:${learner.next.type}:${learner.next.id}`
      const existing = dropOffs.get(key)
      if (existing) {
        existing.learners++
      } else {
        dropOffs.set(key, {
          course: course.slug,
          language: course.language,
          type: learner.next.type,
          title: learner.next.title,
          learners: 1,
        })
      }
    }

    let averagePercent: number | null = null
    if (enrollments.length > 0) {
      averagePercent = Math.round(percentSum / enrollments.length)
    }
    perCourse.push({
      slug: course.slug,
      language: course.language,
      title: course.title,
      enrollments: enrollments.length,
      averagePercent,
      completed,
    })
  }

  const sortedDropOffs = [...dropOffs.values()].sort((a, b) => b.learners - a.learners)
  return {
    courses: perCourse,
    dropOffs: {
      inactiveDays: DROP_OFF_DAYS,
      inactiveLearners,
      steps: sortedDropOffs.slice(0, TOP),
    },
  }
}

/**
 * Comptes invités (parcours d'entrée), à part des élèves :
 * - current : invités aujourd'hui (pas encore inscrits ni supprimés) ;
 * - startedLast30Days : comptes commencés comme invités ces 30 jours ;
 * - convertedLast30Days : parmi eux, ceux qui ont créé leur compte ;
 * - conversionRate : converted / started, en %.
 * Sur 30 jours, comme la suppression des invités inactifs : un invité de
 * cette période n'a pas encore pu être supprimé. Un invité fusionné dans un
 * compte existant (connexion) disparaît des deux nombres.
 */
export async function guestStats() {
  const row = await db
    .from('users')
    .select(
      db.raw('count(*) filter (where is_guest)::int as current'),
      db.raw(
        "count(*) filter (where guest_started_at >= now() - interval '30 days')::int as started"
      ),
      db.raw(
        "count(*) filter (where not is_guest and guest_started_at >= now() - interval '30 days')::int as converted"
      )
    )
    .first()
  return {
    current: row.current,
    startedLast30Days: row.started,
    convertedLast30Days: row.converted,
    conversionRate: percent(row.converted, row.started),
  }
}

/**
 * QCM les plus ratés (au moins RANKING_MIN_ATTEMPTS essais), par leçon (invités compris : c'est la qualité du
 * contenu qu'on mesure, comme les stats par question). Les essais ratés sont estimés à partir de
 * la progression : essais au total moins élèves qui ont réussi.
 */
export async function mostFailedQuizzes() {
  const rows = await db.rawQuery(
    `
    select lessons.title, courses.slug as course, courses.language,
      sum(user_progress.attempts)::int as attempts,
      count(user_progress.completed_at)::int as passed
    from user_progress
    join lessons on lessons.id = user_progress.lesson_id
    join levels on levels.id = lessons.level_id
    join courses on courses.id = levels.course_id
    where user_progress.lesson_id is not null
    group by lessons.id, courses.slug, courses.language
    having sum(user_progress.attempts) > count(user_progress.completed_at)
      and sum(user_progress.attempts) >= ?
    order by sum(user_progress.attempts) - count(user_progress.completed_at) desc, lessons.id
    limit ?
  `,
    [RANKING_MIN_ATTEMPTS, TOP]
  )
  const quizzes = []
  for (const row of rows.rows) {
    const failed = row.attempts - row.passed
    quizzes.push({
      course: row.course,
      language: row.language,
      lesson: row.title,
      attempts: row.attempts,
      failedAttempts: failed,
      failureRate: percent(failed, row.attempts),
    })
  }
  return quizzes
}

/**
 * Questions les plus ratées, à partir de RANKING_MIN_ATTEMPTS essais (compteurs agrégés, sans lien avec les élèves).
 */
export async function mostMissedQuestions() {
  const rows = await db.rawQuery(
    `
    select quiz_questions.question, lessons.title as lesson, courses.slug as course,
      courses.language, stats.attempts, stats.wrong
    from quiz_question_stats as stats
    join quiz_questions on quiz_questions.id = stats.quiz_question_id
    join lessons on lessons.id = quiz_questions.lesson_id
    join levels on levels.id = lessons.level_id
    join courses on courses.id = levels.course_id
    where stats.wrong > 0 and stats.attempts >= ?
    order by stats.wrong::float / stats.attempts desc, stats.wrong desc, quiz_questions.id
    limit ?
  `,
    [RANKING_MIN_ATTEMPTS, TOP]
  )
  const questions = []
  for (const row of rows.rows) {
    questions.push({
      course: row.course,
      language: row.language,
      lesson: row.lesson,
      question: row.question,
      attempts: row.attempts,
      wrong: row.wrong,
      errorRate: percent(row.wrong, row.attempts),
    })
  }
  return questions
}
