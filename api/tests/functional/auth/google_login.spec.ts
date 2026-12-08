import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import mail from '@adonisjs/mail/services/main'
import { DateTime } from 'luxon'
import env from '#start/env'
import User from '#models/user'
import type EmailCodeNotification from '#mails/email_code_notification'
import { BrowserSession, REMEMBER_COOKIE, SESSION_COOKIE } from '#tests/helpers/browser_session'
import { createUser, isolateEachTest, PASSWORD, signupPayload } from '#tests/helpers/auth'
import {
  fakeGoogle,
  googleCallback,
  googleRoundTrip,
  restoreGoogle,
  startGoogle,
  type FakeGoogleUser,
} from '#tests/helpers/google'
import { captureRequestLogs } from '#tests/helpers/logs'

const AWA_GOOGLE: FakeGoogleUser = {
  id: 'google-sub-awa',
  email: 'awa@yekola.dev',
  name: 'Awa Mbuyi',
}

async function identitiesOf(userId: number) {
  return db.from('user_identities').where('user_id', userId)
}

async function me(browser: BrowserSession) {
  return browser.get('/api/auth/me')
}

test.group('Google | départ', (group) => {
  isolateEachTest(group)
  group.each.teardown(() => restoreGoogle())

  test('redirection vers Google avec state, scopes et adresse de retour', async ({
    client,
    assert,
  }) => {
    const browser = new BrowserSession(client)

    const { location, state } = await startGoogle(browser)

    assert.equal(
      location.origin + location.pathname,
      'https://accounts.google.com/o/oauth2/v2/auth'
    )
    assert.equal(location.searchParams.get('client_id'), 'yekola-test.apps.googleusercontent.com')
    assert.equal(
      location.searchParams.get('redirect_uri'),
      'http://localhost:5173/api/auth/google/callback'
    )
    assert.include(location.searchParams.get('scope')!, 'openid')
    assert.include(location.searchParams.get('scope')!, 'userinfo.email')
    assert.equal(location.searchParams.get('prompt'), 'select_account')
    assert.isAbove(state.length, 10)
    assert.isTrue(browser.hasCookie('google_oauth_state'))
  })

  test('Google non configuré : retour vers le front avec E_GOOGLE_DISABLED', async ({
    client,
    assert,
  }) => {
    const browser = new BrowserSession(client)
    const clientId = env.get('GOOGLE_CLIENT_ID')!
    env.set('GOOGLE_CLIENT_ID', '')
    let response
    try {
      response = await browser.get('/api/auth/google/redirect', { followRedirects: false })
    } finally {
      env.set('GOOGLE_CLIENT_ID', clientId)
    }

    response.assertStatus(302)
    assert.equal(
      response.header('location'),
      '/google?intent=login&status=error&code=E_GOOGLE_DISABLED'
    )
  })
})

test.group('Google | connexion', (group) => {
  isolateEachTest(group)
  group.each.teardown(() => restoreGoogle())

  test('nouveau compte : sans mot de passe, email vérifié, connecté', async ({
    client,
    assert,
  }) => {
    const { mails } = mail.fake()
    const browser = new BrowserSession(client)

    const result = await googleRoundTrip(browser, AWA_GOOGLE)

    assert.deepEqual(result, { path: '/google', intent: 'login', status: 'ok', code: null })
    const user = await User.findByOrFail('email', 'awa@yekola.dev')
    assert.isNull(user.password)
    assert.isNotNull(user.emailVerifiedAt)
    assert.equal(user.fullName, 'Awa Mbuyi')
    assert.equal(user.role, 'user')
    const identities = await identitiesOf(user.id)
    assert.lengthOf(identities, 1)
    assert.equal(identities[0].provider_user_id, 'google-sub-awa')
    // Aucun jeton Google en base
    assert.notInclude(JSON.stringify(identities), 'jeton-google-secret')
    // Pas d'email de vérification : Google a confirmé l'adresse
    mails.assertNoneQueued()

    const response = await me(browser)
    response.assertStatus(200)
    assert.containSubset(response.body().data, {
      email: 'awa@yekola.dev',
      emailVerified: true,
      hasPassword: false,
      googleLinked: true,
      onboardingCompletedAt: null,
    })
  })

  test('langue du nouveau compte : ?lang, sinon le navigateur, sinon le français', async ({
    client,
    assert,
  }) => {
    const chosen = new BrowserSession(client)
    chosen.language = 'fr-FR'
    await googleRoundTrip(
      chosen,
      { id: 'g1', email: 'un@yekola.dev' },
      '/api/auth/google/redirect?lang=en'
    )

    const detected = new BrowserSession(client)
    detected.language = 'en-GB,en;q=0.9'
    await googleRoundTrip(detected, { id: 'g2', email: 'deux@yekola.dev' })

    const nothing = new BrowserSession(client)
    await googleRoundTrip(nothing, { id: 'g3', email: 'trois@yekola.dev' })

    const un = await User.findByOrFail('email', 'un@yekola.dev')
    const deux = await User.findByOrFail('email', 'deux@yekola.dev')
    const trois = await User.findByOrFail('email', 'trois@yekola.dev')
    assert.equal(un.locale, 'en')
    assert.equal(deux.locale, 'en')
    assert.equal(trois.locale, 'fr')
  })

  test('?lang invalide : refusé', async ({ client }) => {
    const browser = new BrowserSession(client)

    const response = await browser.get('/api/auth/google/redirect?lang=de', {
      followRedirects: false,
    })

    response.assertStatus(422)
  })

  test('nom trop court chez Google : début de l’email', async ({ client, assert }) => {
    const browser = new BrowserSession(client)

    await googleRoundTrip(browser, { id: 'g1', email: 'kabongo@yekola.dev', name: ' ' })

    const user = await User.findByOrFail('email', 'kabongo@yekola.dev')
    assert.equal(user.fullName, 'kabongo')
  })

  test('« se souvenir de moi » seulement avec ?remember=1', async ({ client, assert }) => {
    const without = new BrowserSession(client)
    await googleRoundTrip(without, AWA_GOOGLE)
    const withRemember = new BrowserSession(client)
    await googleRoundTrip(withRemember, AWA_GOOGLE, '/api/auth/google/redirect?remember=1')

    assert.isFalse(without.hasCookie(REMEMBER_COOKIE))
    assert.isTrue(withRemember.hasCookie(REMEMBER_COOKIE))
    // La session expirée se rouvre grâce au cookie
    withRemember.forgetCookie(SESSION_COOKIE)
    const response = await me(withRemember)
    response.assertStatus(200)
  })

  test('compte Google déjà relié : même compte, pas de doublon', async ({ client, assert }) => {
    const first = new BrowserSession(client)
    await googleRoundTrip(first, AWA_GOOGLE)
    const second = new BrowserSession(client)

    // Google peut renvoyer une autre adresse : l'identifiant `sub` fait foi
    const result = await googleRoundTrip(second, {
      ...AWA_GOOGLE,
      email: 'awa.nouvelle@yekola.dev',
    })

    assert.equal(result.status, 'ok')
    const users = await db.from('users')
    assert.lengthOf(users, 1)
    const response = await me(second)
    assert.equal(response.body().data.email, 'awa@yekola.dev')
  })

  test('compte vérifié avec le même email : relié, mot de passe gardé', async ({
    client,
    assert,
  }) => {
    const user = await createUser()
    user.emailVerifiedAt = DateTime.now()
    await user.save()
    await user.refresh()
    const versionBefore = user.sessionVersion
    const browser = new BrowserSession(client)

    const result = await googleRoundTrip(browser, AWA_GOOGLE)

    assert.equal(result.status, 'ok')
    await user.refresh()
    assert.isNotNull(user.password)
    assert.equal(user.sessionVersion, versionBefore)
    assert.lengthOf(await identitiesOf(user.id), 1)
    await User.verifyCredentials('awa@yekola.dev', PASSWORD)
  })

  test('attaque : compte pré-créé avec l’email de la victime, jamais vérifié', async ({
    client,
    assert,
  }) => {
    mail.fake()
    // Le pirate s'inscrit avec l'email de la victime, reste connecté
    // (avec « se souvenir de moi ») et demande un code de mot de passe
    const attacker = new BrowserSession(client)
    await attacker.fetchCsrfToken()
    const signup = await attacker.post('/api/auth/signup', signupPayload({ rememberMe: true }))
    signup.assertStatus(201)
    await attacker.post('/api/auth/password/forgot', { email: 'awa@yekola.dev' })
    const attackerRemember = attacker.cookieValue(REMEMBER_COOKIE)
    assert.exists(attackerRemember)

    // La victime se connecte avec Google
    const victim = new BrowserSession(client)
    const result = await googleRoundTrip(victim, AWA_GOOGLE)

    assert.equal(result.status, 'ok')
    const victimMe = await me(victim)
    victimMe.assertStatus(200)
    assert.isTrue(victimMe.body().data.emailVerified)
    assert.isFalse(victimMe.body().data.hasPassword)

    // Le pirate a perdu sa session…
    const attackerMe = await me(attacker)
    attackerMe.assertStatus(401)
    // … son cookie « se souvenir de moi » ne marche plus…
    const replay = new BrowserSession(client)
    replay.setCookie(REMEMBER_COOKIE, attackerRemember!)
    const replayMe = await me(replay)
    replayMe.assertStatus(401)
    // … son mot de passe non plus…
    await attacker.fetchCsrfToken()
    const login = await attacker.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: PASSWORD,
    })
    login.assertStatus(400)
    // … ni ses codes en attente
    const user = await User.findByOrFail('email', 'awa@yekola.dev')
    assert.lengthOf(await db.from('email_codes').where('user_id', user.id), 0)
    assert.lengthOf(await db.from('remember_me_tokens').where('tokenable_id', user.id), 0)
  })

  test('compte déjà relié à un autre Google avec le même email : refusé', async ({
    client,
    assert,
  }) => {
    const first = new BrowserSession(client)
    await googleRoundTrip(first, { id: 'google-a', email: 'perso@yekola.dev' })
    // Le compte (email awa@) est relié à google-a ; un autre Google utilise
    // maintenant l'email du compte
    await db.from('users').update({ email: 'awa@yekola.dev' })
    const second = new BrowserSession(client)

    const result = await googleRoundTrip(second, { id: 'google-b', email: 'awa@yekola.dev' })

    assert.equal(result.code, 'E_GOOGLE_ACCOUNT_HAS_GOOGLE')
    const response = await me(second)
    response.assertStatus(401)
  })

  test('email non confirmé par Google : refusé, aucun compte créé', async ({ client, assert }) => {
    const browser = new BrowserSession(client)

    const result = await googleRoundTrip(browser, { ...AWA_GOOGLE, verified: false })

    assert.equal(result.code, 'E_GOOGLE_EMAIL_NOT_VERIFIED')
    assert.lengthOf(await db.from('users'), 0)
  })

  test('email non confirmé par Google : un compte existant n’est pas relié', async ({
    client,
    assert,
  }) => {
    const user = await createUser()
    const browser = new BrowserSession(client)

    const result = await googleRoundTrip(browser, { ...AWA_GOOGLE, verified: false })

    assert.equal(result.code, 'E_GOOGLE_EMAIL_NOT_VERIFIED')
    assert.lengthOf(await identitiesOf(user.id), 0)
    await User.verifyCredentials('awa@yekola.dev', PASSWORD)
  })
})

test.group('Google | erreurs du retour', (group) => {
  isolateEachTest(group)
  group.each.teardown(() => restoreGoogle())

  test('l’adresse du front ne contient ni le code ni le state de Google', async ({
    client,
    assert,
  }) => {
    const browser = new BrowserSession(client)
    const { state } = await startGoogle(browser)
    fakeGoogle(AWA_GOOGLE)

    const response = await browser.get(
      `/api/auth/google/callback?code=code-de-test&state=${state}&scope=openid`,
      { followRedirects: false }
    )

    assert.equal(response.header('location'), '/google?intent=login&status=ok')
  })

  test('state falsifié : refusé (protection CSRF)', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    await startGoogle(browser)

    const result = await googleCallback(browser, 'code=code-de-test&state=faux')

    assert.equal(result.code, 'E_GOOGLE_STATE')
    assert.lengthOf(await db.from('users'), 0)
  })

  test('retour sans départ (lien forgé) : refusé', async ({ client, assert }) => {
    const browser = new BrowserSession(client)

    const result = await googleCallback(browser, 'code=code-de-test&state=abc')

    assert.equal(result.code, 'E_GOOGLE_STATE')
  })

  test('le state ne sert qu’une fois', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    const { state } = await startGoogle(browser)
    fakeGoogle(AWA_GOOGLE)
    await googleCallback(browser, `code=code-de-test&state=${state}`)

    const again = await googleCallback(browser, `code=code-de-test&state=${state}`)

    assert.equal(again.code, 'E_GOOGLE_STATE')
  })

  test('refus chez Google : E_GOOGLE_CANCELLED', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    const { state } = await startGoogle(browser)

    const result = await googleCallback(browser, `error=access_denied&state=${state}`)

    assert.equal(result.code, 'E_GOOGLE_CANCELLED')
  })

  test('autre erreur de Google : E_GOOGLE_FAILED', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    const { state } = await startGoogle(browser)

    const result = await googleCallback(browser, `error=server_error&state=${state}`)

    assert.equal(result.code, 'E_GOOGLE_FAILED')
  })

  test('Google en panne : E_GOOGLE_FAILED, journalisé sans secret', async ({ client, assert }) => {
    const browser = new BrowserSession(client)
    let result
    const output = await captureRequestLogs(async () => {
      result = await googleRoundTrip(browser, new Error('invalid_grant'))
    })

    assert.equal(result!.code, 'E_GOOGLE_FAILED')
    assert.include(output, 'invalid_grant')
    assert.notInclude(output, 'secret-de-test-google')
    assert.notInclude(output, 'code-de-test')
  })
})

test.group('Google | compte sans mot de passe', (group) => {
  isolateEachTest(group)
  group.each.teardown(() => restoreGoogle())

  test('connexion par mot de passe refusée, même message qu’un mot de passe faux', async ({
    client,
    assert,
  }) => {
    await googleRoundTrip(new BrowserSession(client), AWA_GOOGLE)
    const browser = new BrowserSession(client)
    await browser.fetchCsrfToken()

    const noPassword = await browser.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: 'nimportequoi123',
    })
    await createUser('autre@yekola.dev')
    const wrongPassword = await browser.post('/api/auth/login', {
      email: 'autre@yekola.dev',
      password: 'nimportequoi123',
    })

    noPassword.assertStatus(400)
    assert.deepEqual(noPassword.body(), wrongPassword.body())
  })

  test('créer un mot de passe avec le code à 6 chiffres', async ({ client, assert }) => {
    const { mails } = mail.fake()
    const browser = new BrowserSession(client)
    await googleRoundTrip(browser, AWA_GOOGLE)
    await browser.fetchCsrfToken()

    await browser.post('/api/auth/password/forgot', { email: 'awa@yekola.dev' })
    const code = (mails.queued()[0] as EmailCodeNotification).code
    const reset = await browser.post('/api/auth/password/reset', {
      email: 'awa@yekola.dev',
      code,
      password: 'nouveaumotdepasse456',
      passwordConfirmation: 'nouveaumotdepasse456',
    })
    reset.assertStatus(200)

    await browser.fetchCsrfToken()
    const login = await browser.post('/api/auth/login', {
      email: 'awa@yekola.dev',
      password: 'nouveaumotdepasse456',
    })
    login.assertStatus(200)
    assert.isTrue(login.body().data.hasPassword)
    assert.isTrue(login.body().data.googleLinked)
  })
})
