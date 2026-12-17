import { test } from '@japa/runner'
import * as Sentry from '@sentry/node'
import testUtils from '@adonisjs/core/services/test_utils'
import SentryTestCommand from '#commands/sentry_test'
import { statusOf } from '#exceptions/handler'
import type { ErrorEvent } from '@sentry/node'
import {
  closeErrorTracking,
  flushErrorTracking,
  initErrorTracking,
  reportError,
  scrubEvent,
  scrubText,
} from '#services/error_tracking'

/** Ce qui ne doit jamais apparaître dans ce qui part vers Sentry. */
const SECRETS = [
  'awa@yekola.dev',
  'motdepasse123',
  'Kinshasa-2026',
  '203.0.113.5',
  '483920',
  'eyJhbGciOiJIUzI1NiJ9abcdefghijkl',
]

test.group('Sentry | nettoyage des messages d’erreur', () => {
  test('erreurs SQL : valeurs, emails et clés retirés', ({ assert }) => {
    assert.equal(
      scrubText(
        'insert into "users" ("email") values ($1) - duplicate key value violates unique constraint "users_email_unique" Key (email)=(awa@yekola.dev) already exists.'
      ),
      'insert into "users" ("email") values ($1) - duplicate key value violates unique constraint "users_email_unique" Key (email)=([valeur]) already exists.'
    )
    assert.equal(
      scrubText('invalid input syntax for type integer: "Kinshasa-2026"'),
      'invalid input syntax for type integer: "[valeur]"'
    )
    assert.equal(
      scrubText("select * from users where full_name = 'Awa Mbuyi' and email = 'awa@yekola.dev'"),
      "select * from users where full_name = '[valeur]' and email = '[valeur]'"
    )
  })

  test('emails, adresses IP, codes et jetons retirés partout', ({ assert }) => {
    assert.equal(scrubText('Envoi à awa@yekola.dev raté'), 'Envoi à [email] raté')
    assert.equal(scrubText('depuis 203.0.113.5 et 2001:db8::1:2'), 'depuis [ip] et [ip]')
    assert.equal(scrubText('::ffff:203.0.113.5 et fe80::1'), '[ip] et [ip]')
    // Une heure n'est pas une adresse
    assert.equal(scrubText('à 12:30:45'), 'à 12:30:45')
    assert.equal(scrubText('code 483920 refusé'), 'code [nombre] refusé')
    assert.equal(
      scrubText('jeton eyJhbGciOiJIUzI1NiJ9abcdefghijkl invalide'),
      'jeton [jeton] invalide'
    )
    // Un message sans donnée reste lisible
    assert.equal(
      scrubText('Cannot read properties of undefined (reading level)'),
      'Cannot read properties of undefined (reading level)'
    )
  })

  test('événement : ni requête, ni utilisateur, ni fil d’Ariane ; textes nettoyés', ({
    assert,
  }) => {
    const event = {
      type: undefined,
      message: 'Échec pour awa@yekola.dev',
      request: {
        url: 'https://yekola.example/api/auth/login?email=awa@yekola.dev',
        method: 'POST',
        data: { email: 'awa@yekola.dev', password: 'motdepasse123' },
        cookies: { yekola_session: 'eyJhbGciOiJIUzI1NiJ9abcdefghijkl' },
        headers: { 'x-forwarded-for': '203.0.113.5' },
        query_string: 'code=483920',
      },
      user: { email: 'awa@yekola.dev', ip_address: '203.0.113.5' },
      breadcrumbs: [{ message: 'login awa@yekola.dev' }],
      extra: { body: { password: 'motdepasse123' } },
      contexts: { state: { timezone: 'Kinshasa-2026' } },
      server_name: 'yekola-prod',
      tags: { route: '/api/auth/login', method: 'POST', email: 'awa@yekola.dev' },
      exception: {
        values: [{ type: 'Error', value: 'Key (email)=(awa@yekola.dev) already exists.' }],
      },
    } as unknown as ErrorEvent

    const clean = scrubEvent(event)
    const json = JSON.stringify(clean)

    for (const secret of SECRETS) {
      assert.notInclude(json, secret)
    }
    assert.isUndefined(clean.request)
    assert.isUndefined(clean.user)
    assert.isUndefined(clean.breadcrumbs)
    assert.isUndefined(clean.extra)
    assert.deepEqual(clean.tags, { route: '/api/auth/login', method: 'POST' })
    assert.equal(clean.exception?.values?.[0]?.value, 'Key (email)=([valeur]) already exists.')
    assert.equal(clean.exception?.values?.[0]?.type, 'Error')
  })
})

test.group('Sentry | ce qui part vraiment', (group) => {
  const sent: string[] = []

  group.each.setup(() => {
    sent.length = 0
    initErrorTracking({
      dsn: 'https://cle@o0.ingest.sentry.io/1',
      environment: 'test',
      transport: (options) =>
        Sentry.createTransport(options, async (request) => {
          let body = request.body
          if (typeof body !== 'string') {
            body = new TextDecoder().decode(body)
          }
          sent.push(body)
          return { statusCode: 200 }
        }),
    })
    return () => closeErrorTracking()
  })

  test('erreur 500 : envoyée, sans données personnelles', async ({ assert }) => {
    // Une erreur réaliste : contexte et utilisateur posés par du code ailleurs
    Sentry.setUser({ email: 'awa@yekola.dev', ip_address: '203.0.113.5' })
    Sentry.setExtra('body', { password: 'motdepasse123' })
    Sentry.addBreadcrumb({ message: 'login awa@yekola.dev' })
    const error = new Error(
      'duplicate key value violates unique constraint "users_email_unique" Key (email)=(awa@yekola.dev) already exists. code 483920 depuis 203.0.113.5'
    )

    reportError(error, 500, { method: 'POST', route: '/api/auth/signup' })
    await flushErrorTracking()

    assert.lengthOf(sent, 1)
    const envelope = sent[0] ?? ''
    for (const secret of SECRETS) {
      assert.notInclude(envelope, secret)
    }
    assert.include(envelope, 'Key (email)=([valeur]) already exists.')
    assert.include(envelope, '/api/auth/signup')
    Sentry.setUser(null)
  })

  test('erreurs attendues (400, 401, 403, 404, 422, 429) : rien n’est envoyé', async ({
    assert,
  }) => {
    for (const status of [400, 401, 403, 404, 422, 429]) {
      reportError(new Error('attendue'), status, { method: 'GET', route: '/api/courses' })
    }
    await flushErrorTracking()
    assert.lengthOf(sent, 0)
  })
})

test.group('Sentry | commande sentry:test', () => {
  test('sans SENTRY_DSN : refuse, rien n’est envoyé', async () => {
    const ace = await testUtils.app.container.make('ace')
    ace.ui.switchMode('raw')
    const command = await ace.create(SentryTestCommand, [])
    await command.exec()
    command.assertFailed()
    command.assertLog('[ red(error) ] SENTRY_DSN est vide : Sentry est désactivé')
  })
})

test.group('Sentry | quelles erreurs partent', () => {
  test('le code HTTP de l’erreur, 500 par défaut', ({ assert }) => {
    assert.equal(statusOf({ status: 422 }), 422)
    assert.equal(statusOf({ status: 404 }), 404)
    assert.equal(statusOf(new Error('inattendue')), 500)
    assert.equal(statusOf({ status: 'abc' }), 500)
    assert.equal(statusOf(null), 500)
    assert.equal(statusOf('texte'), 500)
  })
})

test.group('Sentry | sans DSN', () => {
  test('rien n’est envoyé et rien ne plante', async ({ assert }) => {
    await closeErrorTracking()
    reportError(new Error('boum'), 500, { method: 'GET' })
    assert.isTrue(await flushErrorTracking())
  })
})
