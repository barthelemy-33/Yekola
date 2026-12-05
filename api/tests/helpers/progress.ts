import { DateTime } from 'luxon'
import UserProgress from '#models/user_progress'

/**
 * Marque une leçon comme réussie, en base.
 */
export function completeLessonInDb(userId: number, lessonId: number) {
  return UserProgress.create({
    userId,
    lessonId,
    attempts: 1,
    bestScore: 100,
    completedAt: DateTime.now(),
  })
}
