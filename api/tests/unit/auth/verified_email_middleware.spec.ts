import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import i18nManager from '@adonisjs/i18n/services/main'
import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import VerifiedEmailMiddleware from '#middleware/verified_email_middleware'

/**
 * Aucune route n'utilise encore ce middleware (il servira à relier Google,
 * puis au paiement) : on le teste directement.
 */
async function run(user: User) {
  let forbidden: unknown = null
  let nextCalled = false
  const ctx = {
    auth: { getUserOrFail: () => user },
    i18n: i18nManager.locale('fr'),
    response: {
      forbidden: (body: unknown) => {
        forbidden = body
      },
    },
  } as unknown as HttpContext

  await new VerifiedEmailMiddleware().handle(ctx, async () => {
    nextCalled = true
  })
  return { forbidden, nextCalled }
}

test.group('Middleware | verifiedEmail', () => {
  test('email non vérifié : 403 E_EMAIL_NOT_VERIFIED', async ({ assert }) => {
    const { forbidden, nextCalled } = await run(new User())

    assert.isFalse(nextCalled)
    assert.deepEqual(forbidden, {
      errors: [
        {
          code: 'E_EMAIL_NOT_VERIFIED',
          message: 'Vérifie d’abord ton adresse email : recopie le code reçu par email.',
        },
      ],
    })
  })

  test('email vérifié : la requête continue', async ({ assert }) => {
    const user = new User()
    user.emailVerifiedAt = DateTime.now()

    const { forbidden, nextCalled } = await run(user)

    assert.isTrue(nextCalled)
    assert.isNull(forbidden)
  })
})
