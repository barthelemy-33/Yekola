import { expect, type APIRequestContext } from '@playwright/test'

const MAILPIT = 'http://localhost:8025/api/v1'

/** Email unique par test (la base n'est remise à zéro qu'au lancement). */
export function uniqueEmail(name: string): string {
  return `${name}-${Date.now()}-${Math.floor(Math.random() * 1000)}@yekola.dev`
}

/** Vide la boîte de Mailpit. */
export async function clearMailbox(request: APIRequestContext) {
  const response = await request.delete(`${MAILPIT}/messages`)
  expect(response.ok(), 'Mailpit doit tourner (http://localhost:8025)').toBeTruthy()
}

/** Dernier code à 6 chiffres reçu par cette adresse (attend jusqu'à 15 s). */
export async function readCode(request: APIRequestContext, email: string): Promise<string> {
  let code = ''
  await expect
    .poll(
      async () => {
        const search = await request.get(`${MAILPIT}/search`, {
          params: { query: `to:"${email}"` },
        })
        const list = (await search.json()) as { messages: { ID: string }[] }
        const first = list.messages[0]
        if (!first) {
          return ''
        }
        const message = await request.get(`${MAILPIT}/message/${first.ID}`)
        const body = (await message.json()) as { Text: string }
        const match = body.Text.match(/\b\d{6}\b/)
        if (match) {
          code = match[0]
        }
        return code
      },
      { timeout: 15_000, message: `aucun code reçu pour ${email}` }
    )
    .not.toBe('')
  return code
}

/** Crée un compte par l'API (même chemin que le front : token CSRF puis inscription). */
export async function createAccount(
  request: APIRequestContext,
  account: { fullName: string; email: string; password: string }
) {
  const csrf = await request.get('/api/csrf-token')
  const { token } = (await csrf.json()) as { token: string }
  const response = await request.post('/api/auth/signup', {
    headers: { 'X-CSRF-TOKEN': token, 'Accept': 'application/json' },
    data: { ...account, passwordConfirmation: account.password },
  })
  expect(response.status()).toBe(201)
  // Déconnecte ce contexte : le navigateur du test arrive en visiteur.
  await request.post('/api/auth/logout', {
    headers: { 'X-CSRF-TOKEN': token, 'Accept': 'application/json' },
  })
}
