import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import User from '#models/user'
import { AVATAR_LAYERS, AVATAR_MIN_LAYERS, isValidAvatar } from '#types/avatar'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login } from '#tests/helpers/auth'
import { startGuest } from '#tests/helpers/guests'

/** Le dernier choix de chaque couche : la limite haute acceptée. */
function lastChoices() {
  const avatar: number[] = []
  for (const layer of AVATAR_LAYERS) {
    avatar.push(layer.choices - 1)
  }
  return avatar
}

test.group('Compte | avatar', (group) => {
  isolateEachTest(group)

  test('enregistre la liste de numéros, la renvoie, et null revient à l’initiale', async ({
    client,
    assert,
  }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const me = await browser.get('/api/auth/me')
    assert.isNull(me.body().data.avatar)

    const saved = await browser.put('/api/account/avatar', { avatar: lastChoices() })
    saved.assertStatus(200)
    assert.deepEqual(saved.body().data.avatar, lastChoices())
    const user = await User.findByOrFail('email', 'awa@yekola.dev')
    assert.deepEqual(user.avatar, lastChoices())
    // Stocké comme un tableau JSON (contrainte de la base)
    const row = await db
      .from('users')
      .where('id', user.id)
      .select(db.raw('jsonb_typeof(avatar) AS kind'))
    assert.equal(row[0].kind, 'array')

    const reset = await browser.put('/api/account/avatar', { avatar: null })
    reset.assertStatus(200)
    assert.isNull(reset.body().data.avatar)
  })

  test('numéros refusés : hors couche, négatif, décimal, liste trop courte ou trop longue', async ({
    client,
    assert,
  }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const tooBig = lastChoices()
    tooBig[1] = AVATAR_LAYERS[1].choices
    const negative = lastChoices()
    negative[0] = -1
    const decimal = lastChoices()
    decimal[2] = 0.5
    const bad = [tooBig, negative, decimal, lastChoices().slice(1), [...lastChoices(), 0], 'abc']
    for (const avatar of bad) {
      const response = await browser.put('/api/account/avatar', { avatar })
      response.assertStatus(422)
    }
    const missing = await browser.put('/api/account/avatar', {})
    missing.assertStatus(422)

    const user = await User.findByOrFail('email', 'awa@yekola.dev')
    assert.isNull(user.avatar)
  })

  test('ancienne app : 6 numéros (sans les couleurs) toujours acceptés', async ({
    client,
    assert,
  }) => {
    assert.isAbove(AVATAR_LAYERS.length, AVATAR_MIN_LAYERS)
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const old = lastChoices().slice(0, AVATAR_MIN_LAYERS)
    const response = await browser.put('/api/account/avatar', { avatar: old })

    response.assertStatus(200)
    assert.deepEqual(response.body().data.avatar, old)
    const tooShort = await browser.put('/api/account/avatar', {
      avatar: old.slice(0, AVATAR_MIN_LAYERS - 1),
    })
    tooShort.assertStatus(422)
  })

  test('chaque couche a sa propre limite', ({ assert }) => {
    for (const [index, layer] of AVATAR_LAYERS.entries()) {
      const avatar = lastChoices()
      assert.isTrue(isValidAvatar(avatar))
      avatar[index] = layer.choices
      assert.isFalse(isValidAvatar(avatar), layer.name)
    }
    assert.isFalse(isValidAvatar([...lastChoices(), 0]))
    assert.isFalse(isValidAvatar(lastChoices().slice(1)))
    assert.isFalse(isValidAvatar('abc'))
  })

  test('invité : pas d’avatar (403), et il n’en a jamais', async ({ client, assert }) => {
    const { browser, guest, response } = await startGuest(client)
    assert.isNull(response.body().data.avatar)

    const refused = await browser.put('/api/account/avatar', { avatar: lastChoices() })

    refused.assertStatus(403)
    assert.equal(refused.body().errors[0].code, 'E_ACCOUNT_REQUIRED')
    await guest.refresh()
    assert.isNull(guest.avatar)
  })

  test('visiteur : 401', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.put('/api/account/avatar', { avatar: lastChoices() })

    response.assertStatus(401)
  })
})
