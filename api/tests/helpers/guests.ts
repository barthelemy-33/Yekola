import User from '#models/user'
import type { ApiResponse } from '@japa/api-client'
import { BrowserSession } from '#tests/helpers/browser_session'

type Client = ConstructorParameters<typeof BrowserSession>[0]

/**
 * Visiteur qui touche « Continuer sur le navigateur » : token CSRF, puis
 * POST /api/guests. Renvoie le navigateur (session invité) et l'invité.
 */
export async function startGuest(client: Client, body: Record<string, unknown> = {}) {
  const browser = new BrowserSession(client)
  await browser.fetchCsrfToken()
  const response = await browser.post('/api/guests', body)
  response.assertStatus(201)
  const guest = await User.findOrFail(response.body().data.id)
  return { browser, guest, response }
}

/** S'inscrire à un cours par l'API (comme le front). */
export async function enrollByApi(browser: BrowserSession, slug: string) {
  const response = await browser.post(`/api/courses/${slug}/enroll`)
  if (response.status() !== 201 && response.status() !== 200) {
    response.assertStatus(201)
  }
}

/** Attend une requête et vérifie son statut HTTP. */
export async function expectStatus(request: Promise<ApiResponse>, status: number) {
  const response = await request
  response.assertStatus(status)
  return response
}
