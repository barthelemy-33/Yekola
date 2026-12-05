/**
 * Worker du bac à sable JavaScript : exécute le code d'un élève dans QuickJS,
 * un moteur JavaScript compilé en WebAssembly.
 *
 * Le moteur n'a AUCUNE API Node : pas de require, import, process, fs, réseau
 * ni minuteurs. Il ne reçoit qu'une fonction hôte, qui copie du texte
 * (console.log). Un moteur neuf est créé pour chaque soumission, puis jeté.
 *
 * Ce fichier ne doit importer que les bibliothèques QuickJS et des modules
 * Node, jamais le code de l'application (base de données, configuration…).
 */
import { parentPort } from 'node:worker_threads'
import { isDeepStrictEqual } from 'node:util'
import {
  newQuickJSWASMModuleFromVariant,
  shouldInterruptAfterDeadline,
  type QuickJSContext,
  type QuickJSSyncVariant,
} from 'quickjs-emscripten-core'
import variant from '@jitl/quickjs-wasmfile-release-sync'
import type { JsCheck } from '#types/content'

export type SandboxLimits = {
  timeMs: number
  memoryBytes: number
  stackBytes: number
  outputMaxLines: number
  outputMaxLength: number
}

export type SandboxErrorType = 'syntax' | 'runtime' | 'timeout' | 'limit'

export type SandboxResult = {
  results: boolean[]
  error: { type: SandboxErrorType; message: string } | null
  output: string[]
}

export type SandboxJob = { id: number; code: string; checks: JsCheck[]; limits: SandboxLimits }

type Evaluation = { ok: true; value: string | null } | { ok: false; name: string; message: string }

/**
 * Code exécuté avant celui de l'élève :
 * - console.log transmet du texte à l'hôte ;
 * - __yk garde une copie figée de JSON.stringify, que l'élève ne peut ni
 *   remplacer ni supprimer : il ne peut pas fausser ses propres résultats en
 *   redéfinissant JSON.stringify.
 */
const PRELUDE = `
(function () {
  const stringify = JSON.stringify
  const push = globalThis.__yekolaPush
  delete globalThis.__yekolaPush
  function format(value) {
    if (typeof value === 'string') {
      return value
    }
    if (typeof value === 'object' && value !== null) {
      try {
        return stringify(value)
      } catch (error) {
        return String(value)
      }
    }
    return String(value)
  }
  const console = {
    log(...args) {
      const parts = []
      for (const arg of args) {
        parts.push(format(arg))
      }
      push(parts.join(' '))
    },
  }
  Object.defineProperty(globalThis, 'console', { value: console, writable: true, configurable: true })
  Object.defineProperty(globalThis, '__yk', {
    value: Object.freeze({ s: stringify }),
    writable: false,
    configurable: false,
    enumerable: false,
  })
})()
`

// Le paquet ne déclare ses types qu'au format CommonJS : à l'exécution
// (import ESM), `variant` est bien la variante QuickJS.
const QuickJS = await newQuickJSWASMModuleFromVariant(variant as unknown as QuickJSSyncVariant)

function evaluate(vm: QuickJSContext, code: string, filename: string): Evaluation {
  const result = vm.evalCode(code, filename)
  if (result.error) {
    const dumped = vm.dump(result.error)
    result.error.dispose()
    let name = 'Error'
    let message = String(dumped)
    if (dumped && typeof dumped === 'object') {
      name = String(dumped.name ?? 'Error')
      message = String(dumped.message ?? '')
    }
    return { ok: false, name, message: message.slice(0, 300) }
  }
  let value: string | null = null
  if (vm.typeof(result.value) === 'string') {
    value = vm.getString(result.value)
  }
  result.value.dispose()
  return { ok: true, value }
}

function classify(name: string, message: string): SandboxResult['error'] {
  if (name === 'SyntaxError') {
    return { type: 'syntax', message: `${name}: ${message}` }
  }
  if (name === 'InternalError' && message === 'interrupted') {
    return { type: 'timeout', message: 'Execution time limit exceeded (infinite loop?)' }
  }
  if (message === 'out of memory' || message === 'stack overflow' || name === 'RangeError') {
    return { type: 'limit', message: 'Memory or recursion limit exceeded' }
  }
  return { type: 'runtime', message: `${name}: ${message}` }
}

function readValue(evaluation: Evaluation): { found: boolean; value?: unknown } {
  if (!evaluation.ok || evaluation.value === null) {
    return { found: false }
  }
  const parsed = JSON.parse(evaluation.value)
  if (parsed.missing === true || !('value' in parsed)) {
    return { found: false }
  }
  return { found: true, value: parsed.value }
}

function checkExpression(check: JsCheck) {
  if (check.kind === 'js_function_returns') {
    const name = check.function
    return `(function () {
      if (typeof ${name} !== 'function') { return __yk.s({ missing: true }) }
      return __yk.s({ value: ${name}(...${JSON.stringify(check.args)}) })
    })()`
  }
  if (check.kind === 'js_variable_equals') {
    const name = check.variable
    return `(function () {
      if (typeof ${name} === 'undefined') { return __yk.s({ missing: true }) }
      return __yk.s({ value: ${name} })
    })()`
  }
  return null
}

function allFailed(
  job: SandboxJob,
  error: SandboxResult['error'],
  output: string[]
): SandboxResult {
  const results: boolean[] = []
  for (let i = 0; i < job.checks.length; i++) {
    results.push(false)
  }
  return { results, error, output }
}

function runJob(job: SandboxJob): SandboxResult {
  const runtime = QuickJS.newRuntime()
  runtime.setMemoryLimit(job.limits.memoryBytes)
  runtime.setMaxStackSize(job.limits.stackBytes)
  runtime.setInterruptHandler(shouldInterruptAfterDeadline(Date.now() + job.limits.timeMs))
  const vm = runtime.newContext()
  const output: string[] = []
  let outputLength = 0

  try {
    // Seule fonction hôte exposée : elle copie une chaîne, rien d'autre
    const push = vm.newFunction('push', (handle) => {
      if (vm.typeof(handle) !== 'string') {
        return
      }
      const line = vm.getString(handle)
      if (output.length >= job.limits.outputMaxLines) {
        return
      }
      if (outputLength + line.length > job.limits.outputMaxLength) {
        return
      }
      output.push(line)
      outputLength += line.length
    })
    vm.setProp(vm.global, '__yekolaPush', push)
    push.dispose()

    const prelude = evaluate(vm, PRELUDE, 'yekola.js')
    if (!prelude.ok) {
      return allFailed(job, { type: 'limit', message: 'Sandbox setup failed' }, output)
    }

    const main = evaluate(vm, job.code, 'eleve.js')
    if (!main.ok) {
      return allFailed(job, classify(main.name, main.message), output)
    }
    runtime.executePendingJobs(1000)

    const results: boolean[] = []
    for (const check of job.checks) {
      if (check.kind === 'js_console_output') {
        results.push(isDeepStrictEqual(output, check.lines))
        continue
      }
      const expression = checkExpression(check)
      if (expression === null) {
        results.push(false)
        continue
      }
      const evaluation = evaluate(vm, expression, 'verification.js')
      if (!evaluation.ok) {
        const error = classify(evaluation.name, evaluation.message)
        if (error && (error.type === 'timeout' || error.type === 'limit')) {
          return allFailed(job, error, output)
        }
        results.push(false)
        continue
      }
      const read = readValue(evaluation)
      results.push(read.found && isDeepStrictEqual(read.value, check.expected))
    }
    return { results, error: null, output }
  } catch {
    // Débordement de la pile de l'hôte ou état du moteur corrompu
    return allFailed(job, { type: 'limit', message: 'Memory or recursion limit exceeded' }, output)
  } finally {
    try {
      vm.dispose()
      runtime.dispose()
    } catch {
      // Le moteur est jeté de toute façon ; le pool recrée le worker si besoin
    }
  }
}

parentPort?.on('message', (job: SandboxJob) => {
  parentPort?.postMessage({ id: job.id, result: runJob(job) })
})
