import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import testUtils from '@adonisjs/core/services/test_utils'
import { DateTime } from 'luxon'
import { linkGoogle, loginWithGoogle, type GoogleProfile } from '#services/google_accounts'
import { createUser } from '#tests/helpers/auth'

const PROFILE: GoogleProfile = {
  id: 'google-sub-awa',
  email: 'awa@yekola.dev',
  name: 'Awa Mbuyi',
  emailVerified: true,
}

/**
 * Vraie concurrence : pas de transaction globale (une seule connexion
 * rendrait les requêtes séquentielles). La base est vidée après chaque test.
 */
test.group('Google | retours simultanés', (group) => {
  group.each.setup(async () => {
    const cleanup = await testUtils.db().truncate()
    await cleanup()
    return cleanup
  })

  test('nouveau compte : 5 retours en même temps, un seul compte', async ({ assert }) => {
    const calls: Promise<{ id: number }>[] = []
    for (let index = 0; index < 5; index++) {
      calls.push(loginWithGoogle(PROFILE, 'fr'))
    }

    const users = await Promise.all(calls)

    for (const user of users) {
      assert.equal(user.id, users[0].id)
    }
    assert.lengthOf(await db.from('users'), 1)
    assert.lengthOf(await db.from('user_identities'), 1)
  })

  test('relier : 10 essais en même temps, une seule identité, aucune erreur', async ({
    assert,
  }) => {
    const user = await createUser()
    user.emailVerifiedAt = DateTime.now()
    await user.save()

    // 10 essais : sans verrou, l'un d'eux répondait parfois (à tort) « ton
    // compte a déjà un autre Google », la liaison venant d'être faite
    const calls: Promise<void>[] = []
    for (let index = 0; index < 10; index++) {
      calls.push(linkGoogle(user, { ...PROFILE, email: 'awa.perso@gmail.com' }))
    }

    // Aucun essai ne doit échouer
    await Promise.all(calls)
    assert.lengthOf(await db.from('user_identities'), 1)
  })
})
