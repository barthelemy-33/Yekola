import { test } from '@japa/runner'
import User from '#models/user'
import { BrowserSession } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, login } from '#tests/helpers/auth'

test.group('Compte | nom et objectif quotidien', (group) => {
  isolateEachTest(group)

  test('change le nom et l’objectif quotidien', async ({ client, assert }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const response = await browser.put('/api/account/profile', {
      fullName: '  Awa Kabongo ',
      dailyMinutes: 15,
    })

    response.assertStatus(200)
    assert.equal(response.body().data.fullName, 'Awa Kabongo')
    const user = await User.findByOrFail('email', 'awa@yekola.dev')
    assert.equal(user.fullName, 'Awa Kabongo')
    assert.equal(user.onboardingDailyMinutes, 15)
  })

  test('champ absent : inchangé ; null efface l’objectif', async ({ client, assert }) => {
    const user = await createUser()
    user.onboardingDailyMinutes = 10
    await user.save()
    const browser = new BrowserSession(client)
    await login(browser)

    await browser.put('/api/account/profile', { fullName: 'Awa K.' })
    await user.refresh()
    assert.equal(user.onboardingDailyMinutes, 10)

    await browser.put('/api/account/profile', { dailyMinutes: null })
    await user.refresh()
    assert.isNull(user.onboardingDailyMinutes)
    assert.equal(user.fullName, 'Awa K.')
  })

  test('valeurs refusées : nom trop court, objectif hors liste, rôle ignoré', async ({
    client,
    assert,
  }) => {
    await createUser()
    const browser = new BrowserSession(client)
    await login(browser)

    const shortName = await browser.put('/api/account/profile', { fullName: 'A' })
    const badMinutes = await browser.put('/api/account/profile', { dailyMinutes: 20 })
    await browser.put('/api/account/profile', { fullName: 'Awa', role: 'admin' })

    shortName.assertStatus(422)
    badMinutes.assertStatus(422)
    const user = await User.findByOrFail('email', 'awa@yekola.dev')
    assert.equal(user.role, 'user')
  })

  test('visiteur : 401', async ({ client }) => {
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const response = await browser.put('/api/account/profile', { fullName: 'Awa' })

    response.assertStatus(401)
  })
})
