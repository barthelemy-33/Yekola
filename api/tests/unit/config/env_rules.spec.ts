import { test } from '@japa/runner'
import { readFile } from 'node:fs/promises'
import { envProblems, type EnvValues } from '#services/env_rules'

const LONG = 'x'.repeat(32)
const OTHER = 'y'.repeat(32)

function values(overrides: Partial<EnvValues> = {}): EnvValues {
  return {
    NODE_ENV: 'development',
    HOST: 'localhost',
    APP_URL: 'http://localhost:3333',
    APP_KEY: LONG,
    EMAIL_CODE_SECRET: OTHER,
    MAIL_MAILER: 'smtp',
    SESSION_DRIVER: 'database',
    LIMITER_STORE: 'database',
    ...overrides,
  }
}

/** Configuration de production correcte (docs/deploiement.md). */
function production(overrides: Partial<EnvValues> = {}): EnvValues {
  return values({
    NODE_ENV: 'production',
    HOST: '127.0.0.1',
    APP_URL: 'https://yekola.example',
    MAIL_MAILER: 'brevo',
    BREVO_API_KEY: 'cle',
    ...overrides,
  })
}

test.group('Configuration | règles du .env', () => {
  test('configuration correcte : aucun problème', ({ assert }) => {
    assert.deepEqual(envProblems(values()), [])
    assert.deepEqual(envProblems(production()), [])
  })

  test('APP_KEY et EMAIL_CODE_SECRET : au moins 32 caractères', ({ assert }) => {
    const short = 'x'.repeat(31)
    assert.deepEqual(envProblems(values({ APP_KEY: short })), [
      'APP_KEY doit contenir au moins 32 caractères',
    ])
    assert.deepEqual(envProblems(values({ EMAIL_CODE_SECRET: 'z'.repeat(31) })), [
      'EMAIL_CODE_SECRET doit contenir au moins 32 caractères',
    ])
  })

  test('Brevo sans clé : refusé', ({ assert }) => {
    assert.deepEqual(envProblems(values({ MAIL_MAILER: 'brevo' })), [
      'MAIL_MAILER=brevo demande BREVO_API_KEY',
    ])
    assert.deepEqual(envProblems(values({ MAIL_MAILER: 'brevo', BREVO_API_KEY: 'cle' })), [])
  })

  test('production : sessions et limites en base obligatoires', ({ assert }) => {
    const problems = envProblems(production({ SESSION_DRIVER: 'memory', LIMITER_STORE: 'memory' }))
    assert.deepEqual(problems, [
      'en production, SESSION_DRIVER doit valoir database',
      'en production, LIMITER_STORE doit valoir database',
    ])
    // En développement et en test, la mémoire reste permise
    assert.deepEqual(envProblems(values({ SESSION_DRIVER: 'memory', LIMITER_STORE: 'memory' })), [])
  })

  test('APP_KEY et EMAIL_CODE_SECRET : deux clés différentes', ({ assert }) => {
    assert.deepEqual(envProblems(values({ EMAIL_CODE_SECRET: LONG })), [
      'APP_KEY et EMAIL_CODE_SECRET doivent être différentes',
    ])
  })

  test('production : HTTPS, api seulement en local, emails Brevo', ({ assert }) => {
    assert.deepEqual(envProblems(production({ APP_URL: 'http://yekola.example' })), [
      'en production, APP_URL doit commencer par https://',
    ])
    assert.deepEqual(envProblems(production({ APP_URL: 'pas une adresse' })), [
      'en production, APP_URL doit commencer par https://',
    ])
    assert.deepEqual(envProblems(production({ HOST: '0.0.0.0' })), [
      'en production, HOST doit valoir 127.0.0.1 (l’api ne parle qu’à Caddy)',
    ])
    for (const host of ['127.0.0.1', 'localhost', '::1']) {
      assert.deepEqual(envProblems(production({ HOST: host })), [], host)
    }
    assert.deepEqual(envProblems(production({ MAIL_MAILER: 'smtp', BREVO_API_KEY: undefined })), [
      'en production, MAIL_MAILER doit valoir brevo',
    ])
    // En développement : http, toutes les adresses d'écoute et Mailpit restent permis
    assert.deepEqual(envProblems(values({ HOST: '0.0.0.0' })), [])
  })

  test('production : retour de Google sur le vrai domaine, en HTTPS', ({ assert }) => {
    const google = { GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'secret' }
    // Sans GOOGLE_CALLBACK_URL : calculé depuis APP_URL, donc correct
    assert.deepEqual(envProblems(production(google)), [])
    assert.deepEqual(
      envProblems(
        production({
          ...google,
          GOOGLE_CALLBACK_URL: 'https://yekola.example/api/auth/google/callback',
        })
      ),
      []
    )
    const wrong = [
      'http://localhost:5173/api/auth/google/callback',
      'http://yekola.example/api/auth/google/callback',
      'https://autre.example/api/auth/google/callback',
      'https://yekola.example/auth/google/callback',
    ]
    for (const url of wrong) {
      assert.deepEqual(
        envProblems(production({ ...google, GOOGLE_CALLBACK_URL: url })),
        [
          'en production, GOOGLE_CALLBACK_URL doit valoir https://yekola.example/api/auth/google/callback',
        ],
        url
      )
    }
    // Sans Google : pas de vérification du retour
    assert.deepEqual(
      envProblems(production({ GOOGLE_CALLBACK_URL: 'http://localhost:5173/x' })),
      []
    )
  })

  test('le modèle de production (deploy/env/api.env.example) passe les règles', async ({
    assert,
  }) => {
    const file = new URL('../../../../deploy/env/api.env.example', import.meta.url)
    const text = await readFile(file, 'utf8')
    const env: Record<string, string> = {}
    let secret = 0
    for (const line of text.split('\n')) {
      const match = /^([A-Z_]+)=(.*)$/.exec(line)
      if (!match) {
        continue
      }
      let value = match[2] ?? ''
      // Secrets saisis sur le serveur : des valeurs factices, toutes différentes
      if (value.startsWith('<À REMPLIR')) {
        secret += 1
        value = String(secret).repeat(40)
      }
      env[match[1] ?? ''] = value
    }
    assert.equal(env.APP_URL, 'https://yekolaapp.com')
    assert.equal(env.GOOGLE_CALLBACK_URL, 'https://yekolaapp.com/api/auth/google/callback')
    const template = env as unknown as EnvValues
    assert.deepEqual(envProblems(template), [])
    // Avec Google activé, le retour sur yekolaapp.com est accepté
    assert.deepEqual(
      envProblems({ ...template, GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'secret' }),
      []
    )
  })
})
