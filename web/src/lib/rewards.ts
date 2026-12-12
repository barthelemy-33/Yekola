import type { Rewards, User } from './types.ts'

/**
 * Compte après un QCM réussi : XP total et série tels que le serveur les a
 * calculés (rien n'est recompté ici). La journée est faite.
 */
export function withRewards(user: User, rewards: Rewards): User {
  return {
    ...user,
    xp: rewards.xpTotal,
    streak: {
      count: rewards.streak.count,
      best: rewards.streak.best,
      goal: rewards.streak.goal,
      doneToday: true,
    },
  }
}
