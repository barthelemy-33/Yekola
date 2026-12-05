import { Worker } from 'node:worker_threads'
import type { JsCheck } from '#types/content'
import { EXERCISE_LIMITS } from '#services/exercises/limits'
import type {
  SandboxJob,
  SandboxLimits,
  SandboxResult,
} from '#services/exercises/js_sandbox_worker'

export type { SandboxResult } from '#services/exercises/js_sandbox_worker'

/**
 * Trop d'exécutions en attente : l'API répond 503 E_BUSY.
 */
export class SandboxBusyError extends Error {
  code = 'E_BUSY'
  constructor() {
    super('Too many code executions in progress, try again in a moment')
  }
}

type PoolOptions = {
  poolSize: number
  queueLimit: number
  hardTimeoutMs: number
  limits: SandboxLimits
}

type Task = {
  job: SandboxJob
  resolve: (result: SandboxResult) => void
}

type Slot = {
  worker: Worker | null
  task: Task | null
  timer: NodeJS.Timeout | null
}

function workerUrl() {
  // En développement les fichiers sont en .ts, après le build en .js
  let extension = '.js'
  if (import.meta.url.endsWith('.ts')) {
    extension = '.ts'
  }
  return new URL(`./js_sandbox_worker${extension}`, import.meta.url)
}

function failedResult(job: SandboxJob, type: 'timeout' | 'limit'): SandboxResult {
  const results: boolean[] = []
  for (let i = 0; i < job.checks.length; i++) {
    results.push(false)
  }
  let message = 'Memory or recursion limit exceeded'
  if (type === 'timeout') {
    message = 'Execution time limit exceeded (infinite loop?)'
  }
  return { results, error: { type, message }, output: [] }
}

/**
 * Pool de workers pour exécuter le code JS des élèves :
 * - au plus `poolSize` exécutions en même temps, `queueLimit` en attente ;
 * - un worker qui dépasse `hardTimeoutMs` est TUÉ puis remplacé (cas que
 *   l'interruption du moteur ne coupe pas, comme une bombe mémoire) ;
 * - un worker qui plante est remplacé, l'API continue de répondre.
 */
export class JsSandboxPool {
  #options: PoolOptions
  #slots: Slot[] = []
  #queue: Task[] = []
  #nextId = 1

  constructor(options: PoolOptions) {
    this.#options = options
    for (let i = 0; i < options.poolSize; i++) {
      this.#slots.push({ worker: null, task: null, timer: null })
    }
  }

  run(code: string, checks: JsCheck[]): Promise<SandboxResult> {
    const job: SandboxJob = { id: this.#nextId++, code, checks, limits: this.#options.limits }
    return new Promise((resolve, reject) => {
      const task = { job, resolve }
      const slot = this.#idleSlot()
      if (slot) {
        this.#start(slot, task)
        return
      }
      if (this.#queue.length >= this.#options.queueLimit) {
        reject(new SandboxBusyError())
        return
      }
      this.#queue.push(task)
    })
  }

  /**
   * Arrête tous les workers (fin des tests, arrêt de l'application).
   */
  async close() {
    for (const slot of this.#slots) {
      if (slot.timer) {
        clearTimeout(slot.timer)
      }
      if (slot.worker) {
        await slot.worker.terminate()
        slot.worker = null
      }
    }
  }

  #idleSlot() {
    for (const slot of this.#slots) {
      if (slot.task === null) {
        return slot
      }
    }
    return null
  }

  #spawn(slot: Slot) {
    const worker = new Worker(workerUrl(), {
      resourceLimits: { maxOldGenerationSizeMb: 128, maxYoungGenerationSizeMb: 32, stackSizeMb: 4 },
    })
    // Les workers ne doivent pas empêcher le processus de s'arrêter
    worker.unref()
    worker.on('message', (message: { id: number; result: SandboxResult }) => {
      if (slot.task && slot.task.job.id === message.id) {
        this.#finish(slot, message.result)
      }
    })
    worker.on('error', () => this.#replace(slot, worker, 'limit'))
    worker.on('exit', () => this.#replace(slot, worker, 'limit'))
    slot.worker = worker
    return worker
  }

  #start(slot: Slot, task: Task) {
    slot.task = task
    let worker = slot.worker
    if (worker === null) {
      worker = this.#spawn(slot)
    }
    slot.timer = setTimeout(() => {
      const current = slot.worker
      slot.worker = null
      if (current) {
        current.removeAllListeners()
        void current.terminate()
      }
      this.#finish(slot, failedResult(task.job, 'timeout'))
    }, this.#options.hardTimeoutMs)
    worker.postMessage(task.job)
  }

  #replace(slot: Slot, worker: Worker, type: 'timeout' | 'limit') {
    if (slot.worker !== worker) {
      return
    }
    worker.removeAllListeners()
    slot.worker = null
    if (slot.task) {
      this.#finish(slot, failedResult(slot.task.job, type))
    }
  }

  #finish(slot: Slot, result: SandboxResult) {
    if (slot.timer) {
      clearTimeout(slot.timer)
      slot.timer = null
    }
    const task = slot.task
    slot.task = null
    if (task) {
      task.resolve(result)
    }
    const next = this.#queue.shift()
    if (next) {
      this.#start(slot, next)
    }
  }
}

/**
 * Pool partagé par l'application.
 */
export const jsSandbox = new JsSandboxPool({
  poolSize: EXERCISE_LIMITS.poolSize,
  queueLimit: EXERCISE_LIMITS.queueLimit,
  hardTimeoutMs: EXERCISE_LIMITS.hardTimeoutMs,
  limits: {
    timeMs: EXERCISE_LIMITS.timeMs,
    memoryBytes: EXERCISE_LIMITS.memoryBytes,
    stackBytes: EXERCISE_LIMITS.stackBytes,
    outputMaxLines: EXERCISE_LIMITS.outputMaxLines,
    outputMaxLength: EXERCISE_LIMITS.outputMaxLength,
  },
})
