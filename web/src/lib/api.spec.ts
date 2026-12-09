import { beforeEach, describe, expect, test, vi } from 'vitest'
import { api, ApiError, setApiLocale } from './api.ts'

interface Call {
  url: string
  method: string
  headers: Record<string, string>
  body: unknown
}

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

/**
 * Faux serveur : /api/csrf-token renvoie un token numéroté (token-1, token-2…),
 * les autres routes répondent avec les réponses données, dans l'ordre.
 */
function fakeServer(responses: (() => Response)[]) {
  const calls: Call[] = []
  let tokens = 0
  const fetchMock = vi.fn(async (input: string, init: RequestInit = {}) => {
    let body: unknown = undefined
    if (typeof init.body === 'string') {
      body = JSON.parse(init.body)
    }
    calls.push({
      url: input,
      method: init.method ?? 'GET',
      headers: (init.headers ?? {}) as Record<string, string>,
      body,
    })
    if (input === '/api/csrf-token') {
      tokens++
      return jsonResponse(200, { token: `token-${tokens}` })
    }
    const next = responses.shift()
    if (!next) {
      throw new Error(`Réponse inattendue pour ${input}`)
    }
    return next()
  })
  vi.stubGlobal('fetch', fetchMock)
  return calls
}

function apiCalls(calls: Call[]) {
  return calls.filter((call) => call.url !== '/api/csrf-token')
}

function csrfCalls(calls: Call[]) {
  return calls.filter((call) => call.url === '/api/csrf-token')
}

describe('client API', () => {
  beforeEach(() => {
    setApiLocale('fr')
  })

  test('GET : JSON, langue, même origine, sans token CSRF', async () => {
    const calls = fakeServer([() => jsonResponse(200, { courses: [] })])

    const data = await api.get<{ courses: unknown[] }>('/courses')

    expect(data).toEqual({ courses: [] })
    expect(csrfCalls(calls)).toHaveLength(0)
    const [call] = apiCalls(calls)
    expect(call?.url).toBe('/api/courses')
    expect(call?.headers['Accept']).toBe('application/json')
    expect(call?.headers['Accept-Language']).toBe('fr')
    expect(call?.headers['X-CSRF-TOKEN']).toBeUndefined()
  })

  test('envoie la langue choisie', async () => {
    const calls = fakeServer([() => jsonResponse(200, {})])
    setApiLocale('en')

    await api.get('/courses')

    expect(apiCalls(calls)[0]?.headers['Accept-Language']).toBe('en')
  })

  test('requêtes qui modifient : token CSRF en en-tête, lu une seule fois', async () => {
    const calls = fakeServer([
      () => jsonResponse(200, { ok: 1 }),
      () => jsonResponse(200, { ok: 2 }),
      () => new Response(null, { status: 204 }),
      () => jsonResponse(200, { ok: 4 }),
    ])

    await api.post('/auth/login', { email: 'a@b.cd' })
    await api.patch('/account/profile', { name: 'Mado' })
    await api.delete('/account', { password: 'x' })
    await api.put('/account/locale', { locale: 'en' })

    expect(csrfCalls(calls)).toHaveLength(1)
    const sent = apiCalls(calls)
    expect(sent.map((call) => call.method)).toEqual(['POST', 'PATCH', 'DELETE', 'PUT'])
    for (const call of sent) {
      expect(call.headers['X-CSRF-TOKEN']).toBe('token-1')
      expect(call.headers['Content-Type']).toBe('application/json')
    }
    expect(sent[0]?.body).toEqual({ email: 'a@b.cd' })
  })

  test('réponse vide (204) : renvoie null', async () => {
    fakeServer([() => new Response(null, { status: 204 })])
    expect(await api.post('/auth/logout')).toBeNull()
  })

  test('token CSRF refusé : relit le token et réessaie une seule fois', async () => {
    const calls = fakeServer([
      () => jsonResponse(403, { errors: [{ message: 'Jeton expiré', code: 'E_BAD_CSRF_TOKEN' }] }),
      () => jsonResponse(200, { ok: true }),
    ])

    const data = await api.post('/auth/login', { email: 'a@b.cd' })

    expect(data).toEqual({ ok: true })
    expect(csrfCalls(calls)).toHaveLength(2)
    const sent = apiCalls(calls)
    expect(sent).toHaveLength(2)
    expect(sent[0]?.headers['X-CSRF-TOKEN']).toBe('token-1')
    expect(sent[1]?.headers['X-CSRF-TOKEN']).toBe('token-2')
    expect(sent[1]?.body).toEqual({ email: 'a@b.cd' })
  })

  test('token CSRF refusé deux fois : pas de boucle, erreur renvoyée', async () => {
    const refused = () =>
      jsonResponse(403, { errors: [{ message: 'Jeton expiré', code: 'E_BAD_CSRF_TOKEN' }] })
    const calls = fakeServer([refused, refused])

    const error = await api.post('/auth/login').catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).code).toBe('E_BAD_CSRF_TOKEN')
    expect(apiCalls(calls)).toHaveLength(2)
  })

  test('un autre 403 ne relance pas la requête', async () => {
    const calls = fakeServer([
      () =>
        jsonResponse(403, { errors: [{ message: 'Non vérifié', code: 'E_EMAIL_NOT_VERIFIED' }] }),
    ])

    const error = (await api
      .post('/exercises/1/submit')
      .catch((caught: unknown) => caught)) as ApiError

    expect(error.status).toBe(403)
    expect(error.code).toBe('E_EMAIL_NOT_VERIFIED')
    expect(error.message).toBe('Non vérifié')
    expect(apiCalls(calls)).toHaveLength(1)
  })

  test('422 : erreurs par champ (le premier message de chaque champ)', async () => {
    fakeServer([
      () =>
        jsonResponse(422, {
          errors: [
            { message: 'Email invalide', rule: 'email', field: 'email' },
            { message: 'Trop court', rule: 'minLength', field: 'password' },
            { message: 'Autre message', rule: 'required', field: 'email' },
          ],
        }),
    ])

    const error = (await api
      .post('/auth/signup', {})
      .catch((caught: unknown) => caught)) as ApiError

    expect(error.status).toBe(422)
    expect(error.code).toBe('E_VALIDATION_ERROR')
    expect(error.fieldErrors()).toEqual({ email: 'Email invalide', password: 'Trop court' })
  })

  test('429 : secondes à attendre', async () => {
    fakeServer([
      () =>
        jsonResponse(429, {
          errors: [{ message: 'Trop de tentatives', code: 'E_TOO_MANY_REQUESTS', retryAfter: 42 }],
        }),
    ])

    const error = (await api.post('/auth/login').catch((caught: unknown) => caught)) as ApiError

    expect(error.code).toBe('E_TOO_MANY_REQUESTS')
    expect(error.retryAfter).toBe(42)
  })

  test('pas de retryAfter : null', async () => {
    fakeServer([() => jsonResponse(500, { errors: [{ message: 'Boum', code: 'E_X' }] })])
    const error = (await api.get('/courses').catch((caught: unknown) => caught)) as ApiError
    expect(error.retryAfter).toBeNull()
  })

  test('réseau coupé : ApiError E_NETWORK', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      })
    )

    const error = (await api.get('/courses').catch((caught: unknown) => caught)) as ApiError

    expect(error).toBeInstanceOf(ApiError)
    expect(error.code).toBe('E_NETWORK')
    expect(error.isNetwork).toBe(true)
    expect(error.status).toBe(0)
  })

  test('réseau coupé pendant la lecture du token : E_NETWORK', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      })
    )
    const error = (await api.post('/auth/login').catch((caught: unknown) => caught)) as ApiError
    expect(error.isNetwork).toBe(true)
  })

  test('réponse sans JSON (proxy en panne) : code inconnu avec le statut', async () => {
    fakeServer([() => new Response('<html>Bad gateway</html>', { status: 502 })])

    const error = (await api.get('/courses').catch((caught: unknown) => caught)) as ApiError

    expect(error.status).toBe(502)
    expect(error.code).toBe('E_UNKNOWN')
    expect(error.isNetwork).toBe(false)
  })
})
