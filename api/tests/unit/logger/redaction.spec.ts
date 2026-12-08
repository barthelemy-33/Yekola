import { test } from '@japa/runner'
import { capturingLogger } from '#tests/helpers/logs'

const SECRETS = [
  'motdepasse-secret',
  'confirmation-secrete',
  '482913',
  'jeton-secret',
  'cookie-secret',
  'Bearer secret',
  'csrf-secret',
  'set-cookie-secret',
]

test.group('Journaux | masquage des secrets', () => {
  test('mots de passe, codes, jetons, cookies et en-têtes sont masqués', ({ assert }) => {
    const { instance, lines } = capturingLogger()

    instance.info({ password: 'motdepasse-secret', token: 'jeton-secret' }, 'premier')
    instance.info({
      body: {
        email: 'awa@yekola.dev',
        password: 'motdepasse-secret',
        passwordConfirmation: 'confirmation-secrete',
        code: '482913',
      },
    })
    instance.info({ code: '482913' })
    instance.info({
      req: {
        headers: {
          'cookie': 'cookie-secret',
          'authorization': 'Bearer secret',
          'x-csrf-token': 'csrf-secret',
        },
      },
      res: { headers: { 'set-cookie': 'set-cookie-secret' } },
    })
    instance.info({ remember: { token: 'jeton-secret' } })

    const output = lines.join('')
    for (const secret of SECRETS) {
      assert.notInclude(output, secret)
    }
    assert.include(output, '[masqué]')
    // Ce qui n'est pas secret reste lisible
    assert.include(output, 'awa@yekola.dev')
    assert.include(output, 'premier')
  })

  test('le code d’une erreur reste visible', ({ assert }) => {
    const { instance, lines } = capturingLogger()
    const error = Object.assign(new Error('Ligne introuvable'), { code: 'E_ROW_NOT_FOUND' })

    instance.error({ err: error }, 'erreur')

    assert.include(lines.join(''), 'E_ROW_NOT_FOUND')
  })
})
