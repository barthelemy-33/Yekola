/** Message « Compte supprimé » pour l'accueil, lu une seule fois. */
const KEY = 'yekola.account_deleted'

export function rememberDeletedNotice() {
  try {
    window.sessionStorage.setItem(KEY, '1')
  } catch {
    // Pas de message, l'accueil s'affiche quand même
  }
}

/** Vrai juste après la suppression du compte ; oublié dès la lecture. */
export function takeDeletedNotice(): boolean {
  try {
    const value = window.sessionStorage.getItem(KEY)
    window.sessionStorage.removeItem(KEY)
    return value === '1'
  } catch {
    return false
  }
}
