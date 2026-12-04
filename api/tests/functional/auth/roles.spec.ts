import { test } from '@japa/runner'
import User from '#models/user'
import db from '@adonisjs/lucid/services/db'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, signupPayload } from '#tests/helpers/auth'

test.group('Auth | rôles', (group) => {
  isolateEachTest(group)

  test("un nouvel inscrit a le rôle 'user'", async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post('/api/auth/signup', signupPayload())
    response.assertStatus(201)
    response.assertBodyContains({ data: { role: 'user' } })

    const user = await User.findByOrFail('email', 'awa@yekola.dev')
    assert.equal(user.role, 'user')
    assert.isFalse(user.isAdmin)
  })

  test("envoyer role: 'admin' à l'inscription ne donne pas le rôle admin", async ({
    client,
    assert,
  }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.post('/api/auth/signup', signupPayload({ role: 'admin' }))
    response.assertStatus(201)
    response.assertBodyContains({ data: { role: 'user' } })

    const user = await User.findByOrFail('email', 'awa@yekola.dev')
    assert.equal(user.role, 'user')
  })

  test('/api/auth/me renvoie le rôle', async ({ client }) => {
    const user = await createUser()
    user.role = 'admin'
    await user.save()

    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()
    await browser.post('/api/auth/login', { email: 'awa@yekola.dev', password: 'motdepasse123' })

    const me = await browser.get('/api/auth/me')
    me.assertStatus(200)
    me.assertBodyContains({ data: { role: 'admin' } })
  })

  test('la base refuse un rôle inconnu', async ({ assert }) => {
    const user = await createUser()

    await assert.rejects(
      () => db.from('users').where('id', user.id).update({ role: 'superadmin' }),
      /users_role_check/
    )
  })
})
