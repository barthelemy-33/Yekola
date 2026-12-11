/**
 * Lance l'API pour les tests de bout en bout, sur la base yekola_e2e SEULEMENT.
 *
 * Le nom de la base est écrit ici en dur (jamais lu ailleurs) : la remise à
 * zéro (migration:fresh) ne peut donc pas toucher la base de dev « yekola ».
 * La base yekola_e2e doit exister (voir README).
 */
import { spawn, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const E2E_DATABASE = 'yekola_e2e'
export const E2E_API_PORT = '3334'

const apiDir = fileURLToPath(new URL('../../api/', import.meta.url))
const env = {
  ...process.env,
  NODE_ENV: 'development',
  PORT: E2E_API_PORT,
  DB_DATABASE: E2E_DATABASE,
  // Limites remises à zéro à chaque lancement.
  LIMITER_STORE: 'memory',
  // Emails vers Mailpit (SMTP local), lus par les tests.
  MAIL_MAILER: 'smtp',
  SMTP_HOST: 'localhost',
  SMTP_PORT: '1025',
}

if (env.DB_DATABASE !== E2E_DATABASE) {
  console.error('Refus : les tests e2e ne tournent que sur yekola_e2e.')
  process.exit(1)
}

const fresh = spawnSync('node', ['ace', 'migration:fresh', '--force'], {
  cwd: apiDir,
  env,
  stdio: 'inherit',
})
if (fresh.status !== 0) {
  console.error('Migration de yekola_e2e impossible : la base existe-t-elle ?')
  process.exit(1)
}

// Le vrai contenu des cours (HTML, CSS, JavaScript), pour les parcours du catalogue.
const sync = spawnSync('node', ['ace', 'content:sync', '--force'], {
  cwd: apiDir,
  env,
  stdio: 'inherit',
})
if (sync.status !== 0) {
  console.error('Synchronisation du contenu impossible sur yekola_e2e.')
  process.exit(1)
}

const server = spawn('node', ['ace', 'serve'], { cwd: apiDir, env, stdio: 'inherit' })
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.kill(signal)
    process.exit(0)
  })
}
server.on('exit', (code) => process.exit(code ?? 0))
