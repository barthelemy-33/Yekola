import { test } from '@japa/runner'
import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import { checkSession } from '#services/sessions'

/**
 * Contexte minimal : une session (clé → valeur) et l'info « reconnecté
 * par le cookie se souvenir de moi ».
 */
function fakeContext(stored: number | undefined, viaRemember: boolean) {
  const values = new Map<string, unknown>()
  if (stored !== undefined) {
    values.set('session_version', stored)
  }
  const ctx = {
    session: {
      get: (key: string) => values.get(key),
      put: (key: string, value: unknown) => values.set(key, value),
    },
    auth: { use: () => ({ viaRemember }) },
  }
  return { ctx: ctx as unknown as HttpContext, values }
}

function userWithVersion(version: number) {
  const user = new User()
  user.sessionVersion = version
  return user
}

test.group('Sessions | checkSession', () => {
  test('numéro à jour : session valable', ({ assert }) => {
    const { ctx } = fakeContext(2, false)
    assert.isTrue(checkSession(ctx, userWithVersion(2)))
  })

  test('numéro dépassé : session fermée', ({ assert }) => {
    const { ctx } = fakeContext(1, false)
    assert.isFalse(checkSession(ctx, userWithVersion(2)))
  })

  test('session sans numéro (ouverte avant cette version) : fermée', ({ assert }) => {
    const { ctx } = fakeContext(undefined, false)
    assert.isFalse(checkSession(ctx, userWithVersion(0)))
  })

  test('reconnexion par « se souvenir de moi » : la session reçoit le numéro', ({ assert }) => {
    const { ctx, values } = fakeContext(undefined, true)
    assert.isTrue(checkSession(ctx, userWithVersion(3)))
    assert.equal(values.get('session_version'), 3)
  })
})
