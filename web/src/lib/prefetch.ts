import { prefetch } from './api.ts'
import type { NextStep, User } from './types.ts'

/** Mode « économie de données » du téléphone (Chrome sur Android). */
function savesData(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  return connection?.saveData === true
}

/**
 * Garde la prochaine leçon pour la relire hors ligne (dans le bus, sans
 * réseau). Pas pour un invité (ses 2 leçons d'essai ne sont pas des
 * téléchargements), ni en économie de données, ni sans réseau. L'API ne la
 * marque pas « ouverte » : le chemin du cours ne change pas.
 */
export function prefetchNextLesson(user: User | null, next: NextStep | null | undefined) {
  if (!user || user.isGuest || !next || next.type !== 'lesson') {
    return
  }
  if (savesData() || !navigator.onLine) {
    return
  }
  void prefetch(`/lessons/${next.id}`)
}
