/**
 * Client de l'API Yekola (fetch maison).
 *
 * - Toujours en JSON, sur la même origine (/api, renvoyé vers AdonisJS par Vite).
 * - Token CSRF : lu une fois sur /api/csrf-token, gardé en mémoire, envoyé dans
 *   X-CSRF-TOKEN sur chaque requête qui modifie quelque chose. Si l'API répond
 *   E_BAD_CSRF_TOKEN (session renouvelée), on relit le token et on réessaie une fois.
 * - Les erreurs deviennent des ApiError, avec un code lisible par l'interface.
 */

export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface ApiFieldError {
  message: string
  code?: string
  field?: string
  rule?: string
  retryAfter?: number
}

export const NETWORK_ERROR = 'E_NETWORK'
export const BAD_CSRF_ERROR = 'E_BAD_CSRF_TOKEN'
export const UNKNOWN_ERROR = 'E_UNKNOWN'

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly errors: ApiFieldError[]

  constructor(status: number, code: string, message: string, errors: ApiFieldError[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.errors = errors
  }

  /** Pas de réponse du serveur (pas de réseau, serveur injoignable). */
  get isNetwork(): boolean {
    return this.code === NETWORK_ERROR
  }

  /** Secondes à attendre après un 429, si l'API les donne. */
  get retryAfter(): number | null {
    for (const error of this.errors) {
      if (typeof error.retryAfter === 'number') {
        return error.retryAfter
      }
    }
    return null
  }

  /** Messages d'erreur par champ de formulaire (le premier message de chaque champ). */
  fieldErrors(): Record<string, string> {
    const result: Record<string, string> = {}
    for (const error of this.errors) {
      if (error.field && !(error.field in result)) {
        result[error.field] = error.message
      }
    }
    return result
  }
}

const API_PREFIX = '/api'

let csrfToken: string | null = null
let locale = 'fr'

/** Langue envoyée à l'API (Accept-Language), pour des messages d'erreur traduits. */
export function setApiLocale(value: string) {
  locale = value
}

/** Oublie le token CSRF (tests, ou déconnexion). */
export function resetCsrfToken() {
  csrfToken = null
}

function needsCsrf(method: Method): boolean {
  return method !== 'GET'
}

async function send(method: Method, path: string, body: unknown): Promise<Response> {
  const headers: Record<string, string> = {
    'Accept': 'application/json',
    'Accept-Language': locale,
  }
  const init: RequestInit = { method, headers, credentials: 'same-origin' }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(body)
  }
  if (needsCsrf(method)) {
    headers['X-CSRF-TOKEN'] = await getCsrfToken()
  }
  try {
    return await fetch(API_PREFIX + path, init)
  } catch {
    throw new ApiError(0, NETWORK_ERROR, 'Network error')
  }
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text()
  if (text === '') {
    return null
  }
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

function toApiError(status: number, payload: unknown): ApiError {
  let errors: ApiFieldError[] = []
  if (payload && typeof payload === 'object' && 'errors' in payload) {
    const list = (payload as { errors: unknown }).errors
    if (Array.isArray(list)) {
      errors = list as ApiFieldError[]
    }
  }
  const first = errors[0]
  let code = UNKNOWN_ERROR
  let message = `HTTP ${status}`
  if (first) {
    message = first.message
    if (first.code) {
      code = first.code
    } else if (first.field) {
      code = 'E_VALIDATION_ERROR'
    }
  }
  return new ApiError(status, code, message, errors)
}

/** Token CSRF de la session, lu une seule fois puis gardé en mémoire. */
export async function getCsrfToken(): Promise<string> {
  if (csrfToken) {
    return csrfToken
  }
  let response: Response
  try {
    response = await fetch(`${API_PREFIX}/csrf-token`, {
      headers: { 'Accept': 'application/json', 'Accept-Language': locale },
      credentials: 'same-origin',
    })
  } catch {
    throw new ApiError(0, NETWORK_ERROR, 'Network error')
  }
  const payload = await readJson(response)
  if (!response.ok) {
    throw toApiError(response.status, payload)
  }
  const token = (payload as { token?: unknown } | null)?.token
  if (typeof token !== 'string' || token === '') {
    throw new ApiError(response.status, UNKNOWN_ERROR, 'Missing CSRF token')
  }
  csrfToken = token
  return token
}

export async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  let response = await send(method, path, body)
  let payload = await readJson(response)

  if (!response.ok && needsCsrf(method)) {
    const error = toApiError(response.status, payload)
    if (error.code === BAD_CSRF_ERROR) {
      resetCsrfToken()
      response = await send(method, path, body)
      payload = await readJson(response)
    }
  }

  if (!response.ok) {
    throw toApiError(response.status, payload)
  }
  return payload as T
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string, body?: unknown) => request<T>('DELETE', path, body),
}
