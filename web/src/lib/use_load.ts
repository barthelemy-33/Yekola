import { useCallback, useEffect, useState } from 'react'
import { ApiError, UNKNOWN_ERROR } from './api.ts'

interface Result<T> {
  load: () => Promise<T>
  attempt: number
  data?: T
  error?: ApiError
}

export interface Loaded<T> {
  /** Vrai tant que la réponse du chargement en cours n'est pas arrivée. */
  loading: boolean
  data: T | undefined
  error: ApiError | undefined
  /** Recharge (après « Réessayer », une inscription…). */
  reload: () => void
}

function asApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error
  }
  return new ApiError(0, UNKNOWN_ERROR, String(error))
}

/**
 * Charge des données de l'API à l'affichage, et de nouveau quand `load`
 * change (mémoriser `load` avec useCallback : ses dépendances décident
 * du rechargement). Une réponse arrivée trop tard est ignorée.
 */
export function useLoad<T>(load: () => Promise<T>): Loaded<T> {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result<T> | null>(null)

  useEffect(() => {
    let active = true
    load().then(
      (data) => {
        if (active) {
          setResult({ load, attempt, data })
        }
      },
      (error: unknown) => {
        if (active) {
          setResult({ load, attempt, error: asApiError(error) })
        }
      }
    )
    return () => {
      active = false
    }
  }, [load, attempt])

  const reload = useCallback(() => setAttempt((value) => value + 1), [])

  // Résultat d'un ancien chargement : on attend le nouveau.
  if (!result || result.load !== load || result.attempt !== attempt) {
    return { loading: true, data: undefined, error: undefined, reload }
  }
  return { loading: false, data: result.data, error: result.error, reload }
}
