/**
 * Vérifie le poids du JavaScript au premier chargement (après `npm run build`).
 * On compte le script d'entrée et les modules préchargés par dist/index.html,
 * compressés en gzip. Limite : 150 Ko (docs/design.md, section 10).
 */
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { join } from 'node:path'

const LIMIT_KB = 150
const dist = new URL('../dist/', import.meta.url).pathname
const html = readFileSync(join(dist, 'index.html'), 'utf8')

const files = []
for (const match of html.matchAll(/<script[^>]+src="([^"]+\.js)"/g)) {
  files.push(match[1])
}
for (const match of html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="([^"]+\.js)"/g)) {
  files.push(match[1])
}

let total = 0
for (const file of files) {
  const size = gzipSync(readFileSync(join(dist, file))).length
  total += size
  console.log(`${(size / 1024).toFixed(1).padStart(7)} Ko  ${file}`)
}
console.log(`${(total / 1024).toFixed(1).padStart(7)} Ko  total gzip (limite ${LIMIT_KB} Ko)`)

if (files.length === 0) {
  console.error('Aucun script trouvé dans dist/index.html')
  process.exit(1)
}
if (total > LIMIT_KB * 1024) {
  console.error('Trop lourd : le premier chargement dépasse la limite.')
  process.exit(1)
}
