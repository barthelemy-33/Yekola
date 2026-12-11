import { describe, expect, test } from 'vitest'
import { homeFor, PATHS, redirectFor, safeNext } from './redirects.ts'
import { makeUser } from '../test/render.tsx'

const at = (pathname: string, search = '') => ({ pathname, search })

describe('adresse de retour (?suite=)', () => {
  test("accepte une page de l'app", () => {
    expect(safeNext('/apprendre')).toBe('/apprendre')
    expect(safeNext('/cours/html?niveau=2')).toBe('/cours/html?niveau=2')
  })

  test('refuse les adresses externes ou bizarres', () => {
    expect(safeNext(null)).toBeNull()
    expect(safeNext('')).toBeNull()
    expect(safeNext('https://pirate.example')).toBeNull()
    expect(safeNext('//pirate.example')).toBeNull()
    expect(safeNext('/\\pirate.example')).toBeNull()
    expect(safeNext('apprendre')).toBeNull()
  })
})

describe('où va un élève connecté', () => {
  test('onboarding pas fini : /bienvenue, même avec une suite', () => {
    const user = makeUser({ onboardingCompletedAt: null })
    expect(homeFor(user, '/apprendre')).toBe(PATHS.onboarding)
  })

  test('onboarding fini : la suite si elle est sûre, sinon le cours', () => {
    const user = makeUser()
    expect(homeFor(user, '/cours/html')).toBe('/cours/html')
    expect(homeFor(user, '//pirate.example')).toBe(PATHS.learn)
    expect(homeFor(user)).toBe(PATHS.learn)
  })
})

describe('gardes des pages', () => {
  test("pages visiteurs : ouvertes au visiteur, l'élève connecté repart", () => {
    expect(redirectFor('guest', null, at('/connexion'))).toBeNull()
    expect(redirectFor('guest', makeUser(), at('/connexion'))).toBe(PATHS.learn)
    expect(redirectFor('guest', makeUser(), at('/connexion', '?suite=%2Fcours%2Fcss'))).toBe(
      '/cours/css'
    )
    expect(redirectFor('guest', makeUser({ onboardingCompletedAt: null }), at('/'))).toBe(
      PATHS.onboarding
    )
  })

  test('pages protégées : le visiteur va à la connexion, avec la page demandée en suite', () => {
    expect(redirectFor('user', null, at('/verifier-email'))).toBe(
      '/connexion?suite=%2Fverifier-email'
    )
    expect(redirectFor('onboarded', null, at('/apprendre', '?x=1'))).toBe(
      '/connexion?suite=%2Fapprendre%3Fx%3D1'
    )
  })

  test("app : onboarding d'abord", () => {
    const fresh = makeUser({ onboardingCompletedAt: null })
    expect(redirectFor('onboarded', fresh, at('/apprendre'))).toBe(PATHS.onboarding)
    expect(redirectFor('user', fresh, at('/bienvenue'))).toBeNull()
    expect(redirectFor('onboarded', makeUser(), at('/apprendre'))).toBeNull()
  })
})
