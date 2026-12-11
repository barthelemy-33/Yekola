import { vi } from 'vitest'

export interface FakeCall {
  method: string
  path: string
  body: unknown
  headers: Record<string, string>
}

type Reply = { status: number; body?: unknown }
type Handler = Reply | ((call: FakeCall) => Reply)

/**
 * Faux serveur pour les tests d'écrans : `routes` associe « MÉTHODE /chemin »
 * (sans /api) à une réponse. /api/csrf-token répond toujours.
 * Une route absente répond 404, pour qu'un appel inattendu se voie.
 */
export function fakeApi(routes: Record<string, Handler>) {
  const calls: FakeCall[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string, init: RequestInit = {}) => {
      const path = input.replace(/^\/api/, '')
      const method = init.method ?? 'GET'
      if (path === '/csrf-token') {
        return Response.json({ token: 'jeton' })
      }
      let body: unknown = undefined
      if (typeof init.body === 'string') {
        body = JSON.parse(init.body)
      }
      const call = { method, path, body, headers: (init.headers ?? {}) as Record<string, string> }
      calls.push(call)
      const handler = routes[`${method} ${path}`]
      if (!handler) {
        return Response.json(
          { errors: [{ message: 'Introuvable', code: 'E_NOT_FOUND' }] },
          { status: 404 }
        )
      }
      let reply: Reply
      if (typeof handler === 'function') {
        reply = handler(call)
      } else {
        reply = handler
      }
      if (reply.body === undefined) {
        return new Response(null, { status: reply.status })
      }
      return Response.json(reply.body, { status: reply.status })
    })
  )
  return {
    calls,
    /** Appels faits vers une route (« POST /auth/login »). */
    callsTo(route: string) {
      return calls.filter((call) => `${call.method} ${call.path}` === route)
    },
  }
}

/** Corps d'erreur au format de l'API. */
export function apiErrors(...errors: Record<string, unknown>[]) {
  return { errors }
}
