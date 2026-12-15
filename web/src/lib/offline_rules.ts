/**
 * Règles du hors ligne, partagées par le service worker (src/sw/sw.ts) et
 * l'app. Le serveur reste le seul juge : le service worker ne garde que des
 * copies de LECTURES (GET) d'une liste blanche, ne répond jamais à la place
 * du serveur à une écriture (réponse de QCM, exercice, compte), et ne met
 * rien en attente pour plus tard.
 */

/** Version de l'API que ce front sait utiliser (en-tête X-Yekola-Client). */
export const CLIENT_VERSION = 1
export const CLIENT_HEADER = 'X-Yekola-Client'

/** Prochaine leçon gardée pour le hors ligne : l'API ne la marque pas « ouverte ». */
export const PREFETCH_HEADER = 'X-Yekola-Prefetch'

/** Copie servie hors ligne : la valeur est la date où elle a été gardée (ISO). */
export const OFFLINE_HEADER = 'X-Yekola-Offline'

/** Copies des réponses de l'API (effacées à la déconnexion ou au changement de compte). */
export const API_CACHE = 'yekola-api-v1'

/**
 * Liste blanche : seulement ce qu'il faut pour relire hors ligne. Jamais
 * /account, /admin, /onboarding, ni le token CSRF. /auth/me est gardé pour
 * que l'app s'ouvre hors ligne (sinon « Pas de connexion » partout).
 */
const READABLE = [
  /^\/api\/auth\/me$/,
  /^\/api\/courses$/,
  /^\/api\/courses\/[^/]+$/,
  /^\/api\/lessons\/\d+$/,
  /^\/api\/exercises\/\d+$/,
]

/** Peut-on garder une copie de cette requête pour la relire hors ligne ? */
export function isOfflineReadable(method: string, pathname: string): boolean {
  if (method !== 'GET') {
    return false
  }
  for (const pattern of READABLE) {
    if (pattern.test(pathname)) {
      return true
    }
  }
  return false
}

interface CacheLike {
  match: (request: Request, options?: CacheQueryOptions) => Promise<Response | undefined>
  put: (request: Request, response: Response) => Promise<void>
}

/** Copie marquée avec la date où elle est gardée. */
async function stamp(response: Response, savedAt: string): Promise<Response> {
  const headers = new Headers(response.headers)
  headers.set(OFFLINE_HEADER, savedAt)
  return new Response(await response.arrayBuffer(), {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

/** Au-delà de ce délai, la copie gardée est servie (bandeau « Hors ligne »). */
export const NETWORK_TIMEOUT_MS = 6000

export interface NetworkFirstOptions {
  now?: () => Date
  timeoutMs?: number
  /** Garde le service worker en vie jusqu'à la fin de la mise à jour en arrière-plan. */
  waitUntil?: (promise: Promise<unknown>) => void
}

/**
 * Le réseau d'abord : la réponse du serveur est toujours préférée. Une copie
 * n'est gardée que pour une réponse 200. Elle est servie quand le réseau ne
 * répond pas du tout (une erreur du serveur, 401 ou 403, passe telle quelle),
 * ou quand il met plus de timeoutMs à répondre : la copie est alors mise à
 * jour en arrière-plan dès que le réseau répond.
 */
export async function networkFirst(
  request: Request,
  cache: CacheLike,
  fetcher: (request: Request) => Promise<Response>,
  options: NetworkFirstOptions = {}
): Promise<Response> {
  const now = options.now ?? (() => new Date())
  const timeoutMs = options.timeoutMs ?? NETWORK_TIMEOUT_MS
  const network = fetcher(request).then(async (response) => {
    if (response.status === 200) {
      await cache.put(request, await stamp(response.clone(), now().toISOString()))
    }
    return response
  })
  let timer: ReturnType<typeof setTimeout> | undefined
  const slow = new Promise<'slow'>((resolve) => {
    timer = setTimeout(() => resolve('slow'), timeoutMs)
  })
  try {
    const first = await Promise.race([network, slow])
    if (first !== 'slow') {
      return first
    }
    const copy = await findCopy(cache, request)
    if (copy) {
      const background = network.catch(() => undefined)
      if (options.waitUntil) {
        options.waitUntil(background)
      }
      return copy
    }
    return await network
  } catch (error) {
    const copy = await findCopy(cache, request)
    if (copy) {
      return copy
    }
    throw error
  } finally {
    clearTimeout(timer)
  }
}

// ignoreVary : la copie de la prochaine leçon (avec l'en-tête de
// préchargement) sert aussi quand l'élève l'ouvre
function findCopy(cache: CacheLike, request: Request) {
  return cache.match(request, { ignoreVary: true })
}
