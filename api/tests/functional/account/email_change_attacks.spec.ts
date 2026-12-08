import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import mail from '@adonisjs/mail/services/main'
import User from '#models/user'
import { BrowserSession } from '#tests/helpers/browser_session'
import { isolateEachTest, PASSWORD } from '#tests/helpers/auth'
import { type FakeMails, lastCode, login, verifiedUser } from '#tests/helpers/account'
import { googleRoundTrip, restoreGoogle } from '#tests/helpers/google'

const LINK_URL = '/api/account/google/redirect'

/**
 * Le pirate a un compte vérifié (sa propre adresse), y relie SON Google,
 * puis change son email pour celui de la victime (non vérifié).
 */
async function attackerTakesVictimEmail(client: ConstructorParameters<typeof BrowserSession>[0]) {
  const attackerUser = await verifiedUser('pirate@yekola.dev')
  const attacker = new BrowserSession(client)
  await login(attacker, 'pirate@yekola.dev')
  const linked = await googleRoundTrip(
    attacker,
    { id: 'google-pirate', email: 'pirate@gmail.com' },
    LINK_URL
  )
  if (linked.status !== 'ok') {
    throw new Error('Préparation : Google du pirate non relié')
  }
  const change = await attacker.put('/api/account/email', {
    email: 'victime@yekola.dev',
    password: PASSWORD,
  })
  change.assertStatus(200)
  return { attacker, attackerUser }
}

test.group('Compte | email d’une autre personne (attaques)', (group) => {
  isolateEachTest(group)
  let mails: FakeMails
  group.each.setup(() => {
    mails = mail.fake().mails
  })
  group.each.teardown(() => restoreGoogle())

  test('la victime se connecte avec Google : le Google du pirate est retiré', async ({
    client,
    assert,
  }) => {
    const { attacker, attackerUser } = await attackerTakesVictimEmail(client)

    const victim = new BrowserSession(client)
    const result = await googleRoundTrip(victim, {
      id: 'google-victime',
      email: 'victime@yekola.dev',
    })

    assert.equal(result.status, 'ok')
    const identities = await db.from('user_identities').where('user_id', attackerUser.id)
    assert.lengthOf(identities, 1)
    assert.equal(identities[0].provider_user_id, 'google-victime')
    // Le pirate a perdu son accès : session, mot de passe, Google
    const attackerMe = await attacker.get('/api/auth/me')
    attackerMe.assertStatus(401)
    const again = new BrowserSession(client)
    const pirateGoogle = await googleRoundTrip(again, {
      id: 'google-pirate',
      email: 'pirate@gmail.com',
    })
    const pirateMe = await again.get('/api/auth/me')
    // Son Google ouvre un NOUVEAU compte vide (pirate@gmail.com), pas celui de la victime
    assert.equal(pirateGoogle.status, 'ok')
    assert.equal(pirateMe.body().data.email, 'pirate@gmail.com')
    const user = await User.findOrFail(attackerUser.id)
    assert.isNull(user.password)
  })

  test('la victime réinitialise le mot de passe : le Google du pirate est retiré', async ({
    client,
    assert,
  }) => {
    const { attackerUser } = await attackerTakesVictimEmail(client)

    const victim = new BrowserSession(client)
    await victim.fetchCsrfToken()
    await victim.post('/api/auth/password/forgot', { email: 'victime@yekola.dev' })
    const reset = await victim.post('/api/auth/password/reset', {
      email: 'victime@yekola.dev',
      code: lastCode(mails, 'reset_password'),
      password: 'victime-secret-456',
      passwordConfirmation: 'victime-secret-456',
    })

    reset.assertStatus(200)
    assert.lengthOf(await db.from('user_identities').where('user_id', attackerUser.id), 0)
    // Le Google du pirate n'ouvre plus le compte de la victime
    const pirate = new BrowserSession(client)
    await googleRoundTrip(pirate, { id: 'google-pirate', email: 'pirate@gmail.com' })
    const pirateMe = await pirate.get('/api/auth/me')
    assert.notEqual(pirateMe.body().data.id, attackerUser.id)
  })

  test('compte vérifié avec un autre Google : toujours refusé', async ({ client, assert }) => {
    await verifiedUser()
    const owner = new BrowserSession(client)
    await login(owner)
    await googleRoundTrip(owner, { id: 'google-1', email: 'perso@gmail.com' }, LINK_URL)

    const other = new BrowserSession(client)
    const result = await googleRoundTrip(other, { id: 'google-2', email: 'awa@yekola.dev' })

    assert.equal(result.code, 'E_GOOGLE_ACCOUNT_HAS_GOOGLE')
  })
})
