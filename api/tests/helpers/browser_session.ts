import type { ApiClient, ApiRequest, ApiResponse } from '@japa/api-client'

/**
 * Cookies chiffrés par AdonisJS. Les autres (comme le cookie de session)
 * sont signés.
 */
const ENCRYPTED_COOKIES = ['remember_web', 'google_oauth_state']

type WriteOptions = { csrfToken?: string; ip?: string; headers?: Record<string, string> }

export const SESSION_COOKIE = 'yekola_session'
export const REMEMBER_COOKIE = 'remember_web'

/**
 * Se comporte comme un navigateur qui utilise notre front React :
 * - garde les cookies d'une requête à l'autre ;
 * - récupère le token CSRF via GET /api/csrf-token ;
 * - l'envoie dans l'en-tête X-CSRF-TOKEN des requêtes POST et PUT.
 */
export class BrowserSession {
  #client: ApiClient
  #cookies = new Map<string, string>()
  csrfToken = ''
  /** Langue du navigateur (en-tête Accept-Language), si on veut en simuler une. */
  language = ''

  constructor(client: ApiClient) {
    this.#client = client
  }

  /**
   * Récupère un token CSRF, comme le front au démarrage.
   */
  async fetchCsrfToken() {
    const response = await this.get('/api/csrf-token')
    this.csrfToken = response.body().token
    return this.csrfToken
  }

  /**
   * `followRedirects: false` pour lire une redirection (Location) au lieu
   * de la suivre, comme les allers-retours avec Google.
   * `headers` : en-têtes en plus (version du front, préchargement…).
   */
  async get(
    url: string,
    options: { followRedirects?: boolean; headers?: Record<string, string> } = {}
  ) {
    const request = this.#client.get(url).accept('json')
    if (options.followRedirects === false) {
      request.redirects(0)
    }
    for (const [name, value] of Object.entries(options.headers ?? {})) {
      request.header(name, value)
    }
    return this.#send(request)
  }

  async delete(url: string, body: Record<string, unknown> = {}) {
    const request = this.#client.delete(url).accept('json').json(body)
    if (this.csrfToken !== '') {
      request.header('X-CSRF-TOKEN', this.csrfToken)
    }
    return this.#send(request)
  }

  async post(url: string, body: Record<string, unknown> = {}, options: WriteOptions = {}) {
    return this.#write('post', url, body, options)
  }

  async put(url: string, body: Record<string, unknown> = {}, options: WriteOptions = {}) {
    return this.#write('put', url, body, options)
  }

  /**
   * Requête qui modifie des données, avec le token CSRF courant.
   * Passer `csrfToken` pour envoyer un autre token (ou une chaîne vide pour
   * n'en envoyer aucun). Passer `ip` pour simuler une autre adresse IP, comme
   * le ferait un proxy (Nginx) avec l'en-tête X-Forwarded-For.
   */
  async #write(
    method: 'post' | 'put',
    url: string,
    body: Record<string, unknown>,
    options: WriteOptions
  ) {
    let token = this.csrfToken
    if (options.csrfToken !== undefined) {
      token = options.csrfToken
    }

    let request = this.#client.post(url)
    if (method === 'put') {
      request = this.#client.put(url)
    }
    request.accept('json').json(body)
    if (token !== '') {
      request.header('X-CSRF-TOKEN', token)
    }
    if (options.ip) {
      request.header('X-Forwarded-For', options.ip)
    }
    for (const [name, value] of Object.entries(options.headers ?? {})) {
      request.header(name, value)
    }
    return this.#send(request)
  }

  hasCookie(name: string) {
    return this.#cookies.has(name)
  }

  cookieValue(name: string) {
    return this.#cookies.get(name)
  }

  /**
   * Pose un cookie à la main (par exemple un cookie volé, pour un test
   * d'attaque).
   */
  setCookie(name: string, value: string) {
    this.#cookies.set(name, value)
  }

  /**
   * Simule l'expiration de la session : le navigateur n'a plus que
   * ses autres cookies (par exemple « se souvenir de moi »).
   */
  forgetCookie(name: string) {
    this.#cookies.delete(name)
  }

  async #send(request: ApiRequest) {
    if (this.language !== '') {
      request.header('Accept-Language', this.language)
    }
    for (const [name, value] of this.#cookies) {
      if (ENCRYPTED_COOKIES.includes(name)) {
        request.withEncryptedCookie(name, value)
      } else {
        request.withCookie(name, value)
      }
    }

    const response = await request
    this.#storeCookies(response)
    return response
  }

  #storeCookies(response: ApiResponse) {
    const cookies = response.cookies()
    for (const name of Object.keys(cookies)) {
      const cookie = cookies[name]
      let expired = false
      if (cookie.maxAge !== undefined && cookie.maxAge <= 0) {
        expired = true
      }

      if (!cookie.value || expired) {
        this.#cookies.delete(name)
      } else {
        this.#cookies.set(name, cookie.value)
      }
    }
  }
}
