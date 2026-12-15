import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { api, ApiError, resetCsrfToken } from './api.ts'
import { useI18n } from './i18n_context.tsx'
import { clearOfflineData } from './offline_data.ts'
import type { Data, User } from './types.ts'

/**
 * Session de l'élève : `GET /api/auth/me` au démarrage.
 * - loading : on ne sait pas encore (l'écran de démarrage reste affiché) ;
 * - ready : user vaut le compte, ou null pour un visiteur ;
 * - error : l'API ne répond pas (bloc « Pas de connexion » avec Réessayer).
 */
type Status = 'loading' | 'ready' | 'error'

interface AuthValue {
  status: Status
  user: User | null
  /** Vrai juste après une déconnexion (pour revenir à l'accueil). */
  loggedOut: boolean
  /** Relit le compte sur l'API (après Google, l'onboarding…). */
  refresh: () => Promise<void>
  /** Compte reçu d'une réponse de l'API (connexion, inscription, vérification). */
  signIn: (user: User) => void
  /** Compte mis à jour sans nouvelle session (profil, XP et série après un QCM). */
  updateUser: (user: User) => void
  logout: () => Promise<void>
  /**
   * Oublie la session dans le navigateur, sans appel à l'API : le serveur
   * l'a déjà fermée (mot de passe réinitialisé, compte supprimé).
   * `toHome` : comme une déconnexion, les pages protégées renvoient à l'accueil.
   */
  forget: (toHome?: boolean) => void
}

const AuthContext = createContext<AuthValue | null>(null)

async function fetchMe(): Promise<User | null> {
  try {
    const response = await api.get<Data<User>>('/auth/me')
    return response.data
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      // Le serveur dit que personne n'est connecté : plus de copies à garder
      await clearOfflineData()
      return null
    }
    throw error
  }
}

interface AuthProviderProps {
  children: ReactNode
  /**
   * Session déjà connue (tests) : pas d'appel à /api/auth/me au démarrage.
   * null = visiteur. Absent = on demande à l'API.
   */
  initialUser?: User | null
}

export function AuthProvider({ children, initialUser }: AuthProviderProps) {
  const { setLocale } = useI18n()
  const known = initialUser !== undefined
  let initialStatus: Status = 'loading'
  if (known) {
    initialStatus = 'ready'
  }
  const [status, setStatus] = useState<Status>(initialStatus)
  const [user, setUser] = useState<User | null>(initialUser ?? null)
  const [loggedOut, setLoggedOut] = useState(false)
  // Compte précédent : un autre compte sur l'appareil efface les copies hors ligne
  const previousId = useRef<number | null>(initialUser?.id ?? null)

  /** La langue du compte passe avant celle de l'appareil. */
  const applyUser = useCallback(
    (next: User | null) => {
      const nextId = next?.id ?? null
      if (previousId.current !== null && previousId.current !== nextId) {
        void clearOfflineData()
      }
      previousId.current = nextId
      setUser(next)
      if (next) {
        setLocale(next.locale)
      }
    },
    [setLocale]
  )

  const refresh = useCallback(async () => {
    try {
      applyUser(await fetchMe())
      setStatus('ready')
    } catch {
      // Session déjà connue (relecture en cours de route) : un raté réseau ne
      // bloque pas l'app, on garde ce qu'on sait. Sinon : « Pas de connexion ».
      setStatus((current) => {
        if (current === 'ready') {
          return 'ready'
        }
        return 'error'
      })
    }
  }, [applyUser])

  // Au démarrage : demande à l'API qui est connecté (sauf session déjà connue).
  useEffect(() => {
    if (known) {
      return
    }
    let active = true
    fetchMe()
      .then((me) => {
        if (active) {
          applyUser(me)
          setStatus('ready')
        }
      })
      .catch(() => {
        if (active) {
          setStatus('error')
        }
      })
    return () => {
      active = false
    }
  }, [known, applyUser])

  const signIn = useCallback(
    (next: User) => {
      // La session vient d'être renouvelée : on relira le token CSRF.
      resetCsrfToken()
      setLoggedOut(false)
      applyUser(next)
      setStatus('ready')
    },
    [applyUser]
  )

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch (error) {
      // Déjà déconnecté côté serveur : on continue. Sinon, on laisse l'erreur remonter.
      if (!(error instanceof ApiError && error.status === 401)) {
        throw error
      }
    }
    resetCsrfToken()
    await clearOfflineData()
    previousId.current = null
    setLoggedOut(true)
    setUser(null)
  }, [])

  const forget = useCallback((toHome = false) => {
    resetCsrfToken()
    void clearOfflineData()
    previousId.current = null
    setLoggedOut(toHome)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ status, user, loggedOut, refresh, signIn, updateUser: applyUser, logout, forget }),
    [status, user, loggedOut, refresh, signIn, applyUser, logout, forget]
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error('useAuth doit être utilisé dans <AuthProvider>')
  }
  return value
}

/** Compte de l'élève connecté (pages protégées seulement). */
export function useUser(): User {
  const { user } = useAuth()
  if (!user) {
    throw new Error('useUser : aucun élève connecté')
  }
  return user
}
