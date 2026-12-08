import { test } from '@japa/runner'
import { envProblems, type EnvValues } from '#services/env_rules'

const LONG = 'x'.repeat(32)

function values(overrides: Partial<EnvValues> = {}): EnvValues {
  return {
    NODE_ENV: 'development',
    APP_KEY: LONG,
    EMAIL_CODE_SECRET: LONG,
    MAIL_MAILER: 'smtp',
    SESSION_DRIVER: 'database',
    LIMITER_STORE: 'database',
    ...overrides,
  }
}

test.group('Configuration | règles du .env', () => {
  test('configuration correcte : aucun problème', ({ assert }) => {
    assert.deepEqual(envProblems(values()), [])
    assert.deepEqual(envProblems(values({ NODE_ENV: 'production' })), [])
  })

  test('APP_KEY et EMAIL_CODE_SECRET : au moins 32 caractères', ({ assert }) => {
    const short = 'x'.repeat(31)
    assert.deepEqual(envProblems(values({ APP_KEY: short })), [
      'APP_KEY doit contenir au moins 32 caractères',
    ])
    assert.deepEqual(envProblems(values({ EMAIL_CODE_SECRET: short })), [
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
    const problems = envProblems(
      values({ NODE_ENV: 'production', SESSION_DRIVER: 'memory', LIMITER_STORE: 'memory' })
    )
    assert.deepEqual(problems, [
      'en production, SESSION_DRIVER doit valoir database',
      'en production, LIMITER_STORE doit valoir database',
    ])
    // En développement et en test, la mémoire reste permise
    assert.deepEqual(envProblems(values({ SESSION_DRIVER: 'memory', LIMITER_STORE: 'memory' })), [])
  })
})
