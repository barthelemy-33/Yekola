import { Writable } from 'node:stream'
import { Logger } from '@adonisjs/core/logger'
import logger from '@adonisjs/core/services/logger'
import loggerConfig from '#config/logger'

/**
 * Un logger construit avec NOTRE configuration (masquage compris), qui écrit
 * dans un tableau au lieu de la console.
 */
export function capturingLogger() {
  const lines: string[] = []
  const stream = new Writable({
    write(chunk, _encoding, callback) {
      lines.push(chunk.toString())
      callback()
    },
  })
  const instance = new Logger({
    ...loggerConfig.loggers.app,
    enabled: true,
    level: 'trace',
    destination: stream,
  })
  return { instance, lines }
}

/**
 * Pendant `callback`, chaque requête HTTP reçoit un logger qui capture ses
 * journaux (ctx.logger vient de logger.child, appelé par le serveur).
 */
export async function captureRequestLogs(callback: () => Promise<void>) {
  const { instance, lines } = capturingLogger()
  const original = logger.child
  logger.child = (bindings, options) => instance.child(bindings, options)
  try {
    await callback()
  } finally {
    logger.child = original
  }
  return lines.join('')
}
