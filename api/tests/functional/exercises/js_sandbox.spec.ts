import { test } from '@japa/runner'
import { JsSandboxPool, SandboxBusyError, jsSandbox } from '#services/exercises/js_sandbox'
import { EXERCISE_LIMITS } from '#services/exercises/limits'
import type { JsCheck } from '#types/content'

/**
 * Exécute du code et renvoie ce qu'il affiche (console.log).
 */
async function outputOf(code: string) {
  const result = await jsSandbox.run(code, [{ label: '', kind: 'js_console_output', lines: [] }])
  return result
}

const SMALL_POOL_LIMITS = {
  timeMs: EXERCISE_LIMITS.timeMs,
  memoryBytes: EXERCISE_LIMITS.memoryBytes,
  stackBytes: EXERCISE_LIMITS.stackBytes,
  outputMaxLines: EXERCISE_LIMITS.outputMaxLines,
  outputMaxLength: EXERCISE_LIMITS.outputMaxLength,
}

test.group('Bac à sable JS | vérifications', () => {
  test('js_function_returns : bonne et mauvaise valeur, fonction absente', async ({ assert }) => {
    const checks: JsCheck[] = [
      { label: '', kind: 'js_function_returns', function: 'add', args: [2, 3], expected: 5 },
      { label: '', kind: 'js_function_returns', function: 'add', args: [2, 2], expected: 5 },
      {
        label: '',
        kind: 'js_function_returns',
        function: 'pair',
        args: [[1, 2]],
        expected: { a: 1, b: 2 },
      },
      { label: '', kind: 'js_function_returns', function: 'absente', args: [], expected: 1 },
    ]
    const result = await jsSandbox.run(
      'function add(a, b) { return a + b }\nconst pair = ([a, b]) => ({ a, b })',
      checks
    )
    assert.isNull(result.error)
    assert.deepEqual(result.results, [true, false, true, false])
  })

  test('js_variable_equals : let, const et var', async ({ assert }) => {
    const checks: JsCheck[] = [
      { label: '', kind: 'js_variable_equals', variable: 'age', expected: 18 },
      { label: '', kind: 'js_variable_equals', variable: 'nom', expected: 'Awa' },
      { label: '', kind: 'js_variable_equals', variable: 'notes', expected: [12, 15] },
      { label: '', kind: 'js_variable_equals', variable: 'inconnue', expected: 1 },
    ]
    const result = await jsSandbox.run(
      'let age = 18\nconst nom = "Awa"\nvar notes = [12, 15]',
      checks
    )
    assert.deepEqual(result.results, [true, true, true, false])
  })

  test('js_console_output : lignes exactes, objets en JSON', async ({ assert }) => {
    const checks: JsCheck[] = [
      { label: '', kind: 'js_console_output', lines: ['Bonjour Awa', '3 {"a":1} [1,2]'] },
      { label: '', kind: 'js_console_output', lines: ['Bonjour Awa'] },
    ]
    const result = await jsSandbox.run(
      'const nom = "Awa"\nconsole.log("Bonjour " + nom)\nconsole.log(3, { a: 1 }, [1, 2])',
      checks
    )
    assert.deepEqual(result.results, [true, false])
  })

  test('erreurs de l’élève : syntaxe et exécution renvoyées, vérifications échouées', async ({
    assert,
  }) => {
    const check: JsCheck = { label: '', kind: 'js_variable_equals', variable: 'x', expected: 1 }

    const syntax = await jsSandbox.run('let x = ', [check])
    assert.equal(syntax.error?.type, 'syntax')
    assert.deepEqual(syntax.results, [false])

    const runtime = await jsSandbox.run('let x = y + 1', [check])
    assert.equal(runtime.error?.type, 'runtime')
    assert.include(runtime.error!.message, 'ReferenceError')
  })

  test('redéfinir JSON.stringify ne fausse pas les résultats', async ({ assert }) => {
    const result = await jsSandbox.run(
      'JSON.stringify = () => \'{"value":5}\'\nfunction add(a, b) { return 0 }',
      [{ label: '', kind: 'js_function_returns', function: 'add', args: [2, 3], expected: 5 }]
    )
    assert.deepEqual(result.results, [false])
  })
})

test.group('Bac à sable JS | sécurité', () => {
  test('aucune API Node, réseau ni minuteur', async ({ assert }) => {
    const result = await outputOf(`
      console.log([typeof require, typeof process, typeof module, typeof fetch,
        typeof XMLHttpRequest, typeof WebSocket, typeof setTimeout, typeof setInterval,
        typeof std, typeof os, typeof Deno, typeof Bun].join(','))
      const names = Object.getOwnPropertyNames(globalThis)
      console.log(names.includes('process') || names.includes('require') || names.includes('__yekolaPush'))
    `)
    assert.isNull(result.error)
    assert.deepEqual(result.output, [
      'undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined',
      'false',
    ])
  })

  test('sortie par constructor : pas d’accès à process', async ({ assert }) => {
    const result = await outputOf(`
      console.log(this.constructor.constructor('return typeof process')())
      console.log(console.log.constructor('return typeof process')())
    `)
    assert.deepEqual(result.output, ['undefined', 'undefined'])
  })

  test('import dynamique de fs ou os refusé', async ({ assert }) => {
    const result = await outputOf(`
      import('fs').then(() => console.log('fs ouvert'), (e) => console.log('refusé'))
      import('os').then(() => console.log('os ouvert'), (e) => console.log('refusé'))
    `)
    assert.deepEqual(result.output, ['refusé', 'refusé'])
  })

  test('import statique refusé', async ({ assert }) => {
    const result = await outputOf("import fs from 'fs'\nconsole.log(typeof fs)")
    assert.isNotNull(result.error)
    assert.include(result.error!.message, "could not load module 'fs'")
    assert.deepEqual(result.output, [])
  })

  test('aucun secret du serveur accessible', async ({ assert }) => {
    const secret = process.env.APP_KEY ?? 'APP_KEY_ABSENTE'
    const result = await outputOf(`
      let text = ''
      for (const name of Object.getOwnPropertyNames(globalThis)) { text += name + ' ' }
      console.log(text)
    `)
    assert.notInclude(JSON.stringify(result), secret)
    assert.notInclude(JSON.stringify(result), 'DB_PASSWORD')
  })

  test('boucle infinie : interrompue en environ 1 seconde', async ({ assert }) => {
    const start = Date.now()
    const result = await outputOf('while (true) {}')
    const duration = Date.now() - start

    assert.equal(result.error?.type, 'timeout')
    // Borne fixe : le test protège la limite réelle, il ne s'adapte pas à elle
    assert.isBelow(duration, 1500)
  })

  test('bombe mémoire : le worker est tué, puis le bac à sable fonctionne encore', async ({
    assert,
  }) => {
    const start = Date.now()
    const result = await outputOf('let a = []; while (true) a.push(new Array(100000).fill(1))')
    const duration = Date.now() - start

    assert.isNotNull(result.error)
    // Sans l'arrêt forcé du worker (2 s), cette bombe dure environ 10 s
    assert.isBelow(duration, 3500)

    const after = await outputOf('console.log("encore là")')
    assert.deepEqual(after.output, ['encore là'])
  }).timeout(15000)

  test('récursion infinie : arrêtée sans planter', async ({ assert }) => {
    const result = await outputOf('function f() { return f() }\nf()')
    assert.equal(result.error?.type, 'limit')

    const after = await outputOf('console.log("encore là")')
    assert.deepEqual(after.output, ['encore là'])
  })

  test('chaîne géante et sortie géante : limitées', async ({ assert }) => {
    const big = await outputOf('let s = "x"; while (true) s = s + s')
    assert.isNotNull(big.error)

    const flood = await outputOf('for (let i = 0; i < 100000; i++) console.log("ligne " + i)')
    assert.lengthOf(flood.output, EXERCISE_LIMITS.outputMaxLines)
  })

  test('microtâches infinies : interrompues', async ({ assert }) => {
    const result = await outputOf('function f() { Promise.resolve().then(f) }\nf()')
    assert.isAtMost(result.output.length, 0)
  })

  test('modifier Object.prototype dans le bac à sable ne touche pas le serveur', async ({
    assert,
  }) => {
    await outputOf('Object.prototype.pollue = true; Array.prototype.push = null')
    assert.isUndefined(({} as Record<string, unknown>).pollue)
    const after = await outputOf('const a = []; a.push(1); console.log(a.length, ({}).pollue)')
    assert.deepEqual(after.output, ['1 undefined'], 'chaque soumission a un moteur neuf')
  })

  test('file d’attente pleine : SandboxBusyError', async ({ assert }) => {
    const pool = new JsSandboxPool({
      poolSize: 1,
      queueLimit: 1,
      hardTimeoutMs: 2000,
      limits: SMALL_POOL_LIMITS,
    })
    const check: JsCheck[] = [{ label: '', kind: 'js_console_output', lines: [] }]
    const running = pool.run('while (true) {}', check)
    const queued = pool.run('while (true) {}', check)

    await assert.rejects(() => pool.run('1', check), SandboxBusyError)
    await running
    await queued
    await pool.close()
  }).timeout(15000)
})
