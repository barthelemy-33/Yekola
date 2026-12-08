import { GoogleDriver } from '@adonisjs/ally/drivers/google'
import type { BrowserSession } from '#tests/helpers/browser_session'

export type FakeGoogleUser = {
  id: string
  email: string
  name?: string
  verified?: boolean
}

const originalUser = GoogleDriver.prototype.user

/**
 * Remplace l'appel réseau à Google (échange du code puis profil) par un
 * profil choisi, ou par une panne. Tout le reste est réel : cookie `state`,
 * vérification du `state`, session.
 */
export function fakeGoogle(profile: FakeGoogleUser | Error) {
  GoogleDriver.prototype.user = async function () {
    if (profile instanceof Error) {
      throw profile
    }
    let state: 'verified' | 'unverified' = 'verified'
    if (profile.verified === false) {
      state = 'unverified'
    }
    return {
      id: profile.id,
      nickName: profile.name ?? '',
      name: profile.name ?? '',
      email: profile.email,
      avatarUrl: null,
      emailVerificationState: state,
      original: {},
      token: { token: 'jeton-google-secret', type: 'bearer' },
    } as unknown as Awaited<ReturnType<typeof originalUser>>
  }
}

export function restoreGoogle() {
  GoogleDriver.prototype.user = originalUser
}

/**
 * Départ vers Google : renvoie le `state` que Google nous renverrait.
 */
export async function startGoogle(browser: BrowserSession, url = '/api/auth/google/redirect') {
  const response = await browser.get(url, { followRedirects: false })
  response.assertStatus(302)
  const location = new URL(response.header('location')!)
  return { response, location, state: location.searchParams.get('state') ?? '' }
}

/**
 * Retour de Google : résultat lu dans la redirection vers le front.
 */
export async function googleCallback(browser: BrowserSession, query: string) {
  const response = await browser.get(`/api/auth/google/callback?${query}`, {
    followRedirects: false,
  })
  response.assertStatus(302)
  const location = new URL(response.header('location')!, 'http://front.local')
  return {
    path: location.pathname,
    intent: location.searchParams.get('intent'),
    status: location.searchParams.get('status'),
    code: location.searchParams.get('code'),
  }
}

/**
 * Aller-retour complet avec Google, pour ce profil.
 */
export async function googleRoundTrip(
  browser: BrowserSession,
  profile: FakeGoogleUser | Error,
  startUrl = '/api/auth/google/redirect'
) {
  const { state } = await startGoogle(browser, startUrl)
  fakeGoogle(profile)
  return googleCallback(browser, `code=code-de-test&state=${state}`)
}
