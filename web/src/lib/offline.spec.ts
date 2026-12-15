import { describe, expect, test, vi } from 'vitest'
import {
  CLIENT_VERSION,
  isOfflineReadable,
  NETWORK_TIMEOUT_MS,
  networkFirst,
  OFFLINE_HEADER,
} from './offline_rules.ts'
import { api, ApiError, prefetch } from './api.ts'
import { getAppStatus, markUpdateReady, reloadApp } from './app_status.ts'

/** Cache en mémoire, comme celui du navigateur (clé : l'adresse). */
function memoryCache() {
  const store = new Map<string, Response>()
  const options: (CacheQueryOptions | undefined)[] = []
  return {
    store,
    options,
    async match(request: Request, query?: CacheQueryOptions) {
      options.push(query)
      return store.get(request.url)?.clone()
    },
    async put(request: Request, response: Response) {
      store.set(request.url, response)
    },
  }
}

const URL_LESSON = 'https://yekola.test/api/lessons/3'

describe('hors ligne : liste blanche (le serveur reste seul juge)', () => {
  test('lectures gardées : session, catalogue, chemin, leçon, exercice', () => {
    for (const path of [
      '/api/auth/me',
      '/api/courses',
      '/api/courses/html',
      '/api/lessons/3',
      '/api/exercises/9',
    ]) {
      expect(isOfflineReadable('GET', path), path).toBe(true)
    }
  })

  test('jamais : écritures (QCM, exercice, compte), compte, admin, onboarding, token CSRF', () => {
    for (const [method, path] of [
      ['POST', '/api/lessons/3/quiz/start'],
      ['POST', '/api/lessons/3/quiz/answer'],
      ['POST', '/api/exercises/9/submit'],
      ['POST', '/api/courses/html/enroll'],
      ['PUT', '/api/account/profile'],
      ['POST', '/api/auth/logout'],
      ['GET', '/api/account'],
      ['GET', '/api/admin/stats'],
      ['GET', '/api/onboarding'],
      ['GET', '/api/csrf-token'],
      ['GET', '/api/lessons/abc'],
      ['GET', '/api/courses/html/enroll'],
      ['GET', '/api/auth/me/extra'],
      // Mêmes adresses que des lectures gardées, mais des écritures : jamais
      ['PUT', '/api/courses/html'],
      ['DELETE', '/api/lessons/3'],
      ['POST', '/api/auth/me'],
      ['PATCH', '/api/exercises/9'],
    ] as const) {
      expect(isOfflineReadable(method, path), `${method} ${path}`).toBe(false)
    }
  })
})

describe('hors ligne : le réseau d’abord', () => {
  test('réponse 200 : renvoyée telle quelle, copie gardée avec sa date', async () => {
    const cache = memoryCache()
    const response = await networkFirst(
      new Request(URL_LESSON),
      cache,
      async () => Response.json({ data: { id: 3 } }),
      { now: () => new Date('2026-12-14T10:00:00Z') }
    )
    expect(response.headers.get(OFFLINE_HEADER)).toBeNull()
    expect(await response.json()).toEqual({ data: { id: 3 } })
    const copy = cache.store.get(URL_LESSON)
    expect(copy?.headers.get(OFFLINE_HEADER)).toBe('2026-12-14T10:00:00.000Z')
    expect(await copy?.json()).toEqual({ data: { id: 3 } })
  })

  test('réponse d’erreur du serveur (401, 403, 500, 204) : pas de copie, ni d’ancienne copie servie', async () => {
    for (const status of [401, 403, 500, 204]) {
      const cache = memoryCache()
      cache.store.set(URL_LESSON, Response.json({ old: true }))
      let body: string | null = null
      if (status !== 204) {
        body = '{}'
      }
      const response = await networkFirst(
        new Request(URL_LESSON),
        cache,
        async () => new Response(body, { status })
      )
      expect(response.status).toBe(status)
      expect(await cache.store.get(URL_LESSON)?.json()).toEqual({ old: true })
    }
  })

  test('pas de réseau : la copie (avec sa date) ; sans copie, l’erreur passe', async () => {
    const cache = memoryCache()
    await networkFirst(new Request(URL_LESSON), cache, async () => Response.json({ data: 1 }), {
      now: () => new Date('2026-12-14T10:00:00Z'),
    })
    const offline = async (): Promise<Response> => {
      throw new TypeError('Failed to fetch')
    }
    const copy = await networkFirst(new Request(URL_LESSON), cache, offline)
    expect(copy.headers.get(OFFLINE_HEADER)).toBe('2026-12-14T10:00:00.000Z')
    expect(await copy.json()).toEqual({ data: 1 })
    // La copie de la leçon préchargée sert aussi à l'ouverture (en-têtes différents)
    expect(cache.options.at(-1)).toEqual({ ignoreVary: true })

    await expect(
      networkFirst(new Request('https://yekola.test/api/lessons/4'), cache, offline)
    ).rejects.toThrow('Failed to fetch')
  })
})

describe('hors ligne : réseau lent (délai maximum)', () => {
  /** Réseau qui ne répond que quand le test le décide. */
  function slowNetwork() {
    let answer: (response: Response) => void = () => undefined
    let fail: (error: Error) => void = () => undefined
    const fetcher = () =>
      new Promise<Response>((resolve, reject) => {
        answer = resolve
        fail = reject
      })
    return {
      fetcher,
      answer: (response: Response) => answer(response),
      fail: (error: Error) => fail(error),
    }
  }

  async function cacheWithCopy() {
    const cache = memoryCache()
    await networkFirst(
      new Request(URL_LESSON),
      cache,
      async () => Response.json({ v: 'ancienne' }),
      {
        now: () => new Date('2026-12-14T10:00:00Z'),
      }
    )
    return cache
  }

  test('le délai par défaut est d’environ 6 secondes', () => {
    expect(NETWORK_TIMEOUT_MS).toBe(6000)
  })

  test('au-delà du délai : la copie (bandeau « Hors ligne »), puis mise à jour quand le réseau répond', async () => {
    vi.useFakeTimers()
    try {
      const cache = await cacheWithCopy()
      const network = slowNetwork()
      const background: Promise<unknown>[] = []
      const pending = networkFirst(new Request(URL_LESSON), cache, network.fetcher, {
        now: () => new Date('2026-12-15T09:00:00Z'),
        waitUntil: (promise) => background.push(promise),
      })
      await vi.advanceTimersByTimeAsync(NETWORK_TIMEOUT_MS - 1)
      let settled = false
      void pending.then(() => {
        settled = true
      })
      await vi.advanceTimersByTimeAsync(0)
      expect(settled).toBe(false)

      await vi.advanceTimersByTimeAsync(1)
      const copy = await pending
      expect(copy.headers.get(OFFLINE_HEADER)).toBe('2026-12-14T10:00:00.000Z')
      expect(await copy.json()).toEqual({ v: 'ancienne' })
      expect(background).toHaveLength(1)

      network.answer(Response.json({ v: 'nouvelle' }))
      await background[0]
      const updated = cache.store.get(URL_LESSON)
      expect(updated?.headers.get(OFFLINE_HEADER)).toBe('2026-12-15T09:00:00.000Z')
      expect(await updated?.json()).toEqual({ v: 'nouvelle' })
    } finally {
      vi.useRealTimers()
    }
  })

  test('réseau lent sans copie : on attend la réponse du réseau', async () => {
    vi.useFakeTimers()
    try {
      const cache = memoryCache()
      const network = slowNetwork()
      const pending = networkFirst(new Request(URL_LESSON), cache, network.fetcher)
      await vi.advanceTimersByTimeAsync(NETWORK_TIMEOUT_MS * 3)
      network.answer(Response.json({ v: 'nouvelle' }))
      const response = await pending
      expect(response.headers.get(OFFLINE_HEADER)).toBeNull()
      expect(await response.json()).toEqual({ v: 'nouvelle' })
    } finally {
      vi.useRealTimers()
    }
  })

  test('réseau rapide : sa réponse, même avec une copie', async () => {
    const cache = await cacheWithCopy()
    const response = await networkFirst(
      new Request(URL_LESSON),
      cache,
      async () => Response.json({ v: 'nouvelle' }),
      { timeoutMs: 50 }
    )
    expect(response.headers.get(OFFLINE_HEADER)).toBeNull()
    expect(await response.json()).toEqual({ v: 'nouvelle' })
  })

  test('réseau lent qui finit en erreur : la copie reste, sans erreur non gérée', async () => {
    vi.useFakeTimers()
    try {
      const cache = await cacheWithCopy()
      const network = slowNetwork()
      const background: Promise<unknown>[] = []
      const pending = networkFirst(new Request(URL_LESSON), cache, network.fetcher, {
        waitUntil: (promise) => background.push(promise),
      })
      await vi.advanceTimersByTimeAsync(NETWORK_TIMEOUT_MS)
      const copy = await pending
      expect(await copy.json()).toEqual({ v: 'ancienne' })

      network.fail(new TypeError('Failed to fetch'))
      await expect(background[0]).resolves.toBeUndefined()
      expect(await cache.store.get(URL_LESSON)?.json()).toEqual({ v: 'ancienne' })
    } finally {
      vi.useRealTimers()
    }
  })
})

/** fetch simulé, qui note les en-têtes envoyés. */
function stubFetch(reply: (path: string) => Response | Promise<Response>) {
  const headers: Record<string, string>[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string, init: RequestInit = {}) => {
      headers.push((init.headers ?? {}) as Record<string, string>)
      if (input === '/api/csrf-token') {
        return Response.json({ token: 'jeton' })
      }
      return reply(input)
    })
  )
  return headers
}

describe('client API : version du front, copies hors ligne', () => {
  test('chaque requête envoie la version du front (lecture, token CSRF, écriture)', async () => {
    const headers = stubFetch(() => Response.json({ data: 1 }))
    await api.get('/courses')
    await api.post('/auth/logout')
    expect(headers).toHaveLength(3)
    for (const sent of headers) {
      expect(sent['X-Yekola-Client']).toBe(String(CLIENT_VERSION))
    }
  })

  test('front trop ancien (426 E_CLIENT_OUTDATED) : l’app le sait, l’erreur remonte', async () => {
    stubFetch(() =>
      Response.json(
        { errors: [{ code: 'E_CLIENT_OUTDATED', message: 'Nouvelle version' }] },
        { status: 426 }
      )
    )
    await expect(api.get('/courses')).rejects.toBeInstanceOf(ApiError)
    expect(getAppStatus().outdated).toBe(true)
  })

  test('autre erreur : l’app n’est pas « trop ancienne »', async () => {
    stubFetch(() =>
      Response.json({ errors: [{ code: 'E_LOCKED', message: 'Non' }] }, { status: 403 })
    )
    await expect(api.get('/lessons/3')).rejects.toBeInstanceOf(ApiError)
    expect(getAppStatus().outdated).toBe(false)
  })

  test('copie hors ligne : bandeau avec sa date ; réponse du serveur : bandeau retiré', async () => {
    let fromCopy = true
    stubFetch(() => {
      const headers = new Headers()
      if (fromCopy) {
        headers.set(OFFLINE_HEADER, '2026-12-14T10:00:00.000Z')
      }
      return Response.json({ data: 1 }, { headers })
    })
    await api.get('/courses')
    expect(getAppStatus().offline).toEqual({ since: '2026-12-14T10:00:00.000Z' })
    fromCopy = false
    await api.get('/courses')
    expect(getAppStatus().offline).toBeNull()
  })

  test('pas de réseau du tout : hors ligne, et la date connue est gardée', async () => {
    let network = true
    stubFetch(() => {
      if (!network) {
        throw new TypeError('Failed to fetch')
      }
      return Response.json(
        { data: 1 },
        { headers: { [OFFLINE_HEADER]: '2026-12-14T10:00:00.000Z' } }
      )
    })
    await api.get('/courses')
    network = false
    await expect(api.get('/courses')).rejects.toMatchObject({ isNetwork: true })
    expect(getAppStatus().offline).toEqual({ since: '2026-12-14T10:00:00.000Z' })
  })

  test('sans réseau ni copie : hors ligne, sans date', async () => {
    stubFetch(() => {
      throw new TypeError('Failed to fetch')
    })
    await expect(api.get('/courses')).rejects.toMatchObject({ isNetwork: true })
    expect(getAppStatus().offline).toEqual({ since: null })
  })

  test('préchargement : en-tête de préchargement, erreurs ignorées, bandeau inchangé', async () => {
    const headers = stubFetch(() => {
      throw new TypeError('Failed to fetch')
    })
    await expect(prefetch('/lessons/4')).resolves.toBeUndefined()
    expect(headers[0]?.['X-Yekola-Prefetch']).toBe('1')
    expect(headers[0]?.['X-Yekola-Client']).toBe(String(CLIENT_VERSION))
    expect(getAppStatus().offline).toBeNull()
  })
})

describe('« Recharger »', () => {
  test('nouvelle version prête : elle est installée ; sinon simple rechargement', () => {
    const reload = vi.fn()
    vi.stubGlobal('location', { ...window.location, reload })
    reloadApp()
    expect(reload).toHaveBeenCalledTimes(1)

    const apply = vi.fn()
    markUpdateReady(apply)
    expect(getAppStatus().updateReady).toBe(true)
    reloadApp()
    expect(apply).toHaveBeenCalledTimes(1)
    expect(reload).toHaveBeenCalledTimes(1)
  })
})
