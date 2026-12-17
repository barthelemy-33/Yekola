import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { expect, type APIRequestContext, type Page } from '@playwright/test'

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

/** Bonne réponse de chaque question (texte de la question → texte de la réponse). */
export type Answers = Map<string, string>

export async function readSteps(page: Page) {
  const counter = page.getByText(/^Étape \d+ sur \d+$/)
  await expect(counter).toBeVisible()
  const total = Number((await counter.textContent())?.match(/sur (\d+)/)?.[1])
  expect(total).toBeGreaterThan(0)
  for (let step = 1; step < total; step++) {
    await expect(page.getByText(`Étape ${step} sur ${total}`)).toBeVisible()
    await page.getByRole('button', { name: 'Continuer' }).click()
  }
  await expect(page.getByText(`Étape ${total} sur ${total}`)).toBeVisible()
  await page.getByRole('button', { name: 'Commencer le QCM' }).click()
}

/**
 * Répond jusqu'à l'écran de fin (reprises comprises). Avec une bonne réponse
 * connue, on la choisit ; sinon la première.
 */
export async function playQuiz(page: Page, answers: Answers) {
  const end = page.getByText(/^\d+ %$/)
  const options = page.getByRole('list', { name: 'Réponses possibles' }).getByRole('button')
  for (let turn = 0; turn < 30; turn++) {
    await expect(options.first().or(end)).toBeVisible()
    if (await end.isVisible()) {
      return
    }
    const question = (await page.getByRole('heading', { level: 2 }).innerText()).trim()
    const known = answers.get(question)
    let choice = options.first()
    if (known !== undefined) {
      choice = options.filter({ hasText: known }).first()
    }
    await choice.click()
    await page.getByRole('button', { name: 'Valider' }).click()
    const bar = page.getByRole('status')
    await expect(bar).toBeVisible()
    // La bonne réponse porte la coche verte (le serveur l'a envoyée).
    const correct = options.filter({ has: page.locator('svg.text-success') })
    answers.set(question, (await correct.innerText()).trim())
    await bar.getByRole('button', { name: 'Continuer' }).click()
  }
  throw new Error('QCM sans fin')
}

/**
 * Leçon entière, jusqu'à la réussite : étapes, QCM, et si besoin
 * « Réessayer » avec les bonnes réponses notées au premier passage.
 */
export async function passLesson(page: Page) {
  await readSteps(page)
  await expect(page.getByText(/^Question 1 sur \d+$/)).toBeVisible()
  const answers: Answers = new Map()
  await playQuiz(page, answers)
  const retry = page.getByRole('button', { name: 'Réessayer' })
  if (await retry.isVisible()) {
    await retry.click()
    await expect(page.getByText(/^Question 1 sur \d+$/)).toBeVisible()
    await playQuiz(page, answers)
  }
  // Réponses mélangées par le serveur : le premier passage peut déjà réussir
  // (80 % ou plus) sans être parfait.
  await expect(
    page
      .getByRole('heading', { name: 'Parfait, aucune erreur !' })
      .or(page.getByRole('heading', { name: 'Leçon réussie !' }))
  ).toBeVisible()
}

/** Onboarding : on passe les 4 questions. */
export async function skipOnboarding(page: Page) {
  await expect(page).toHaveURL(/\/bienvenue$/)
  for (let question = 1; question <= 4; question++) {
    await expect(page.getByText(`Question ${question} sur 4`)).toBeVisible()
    await page.getByRole('button', { name: 'Passer' }).click()
  }
}

/**
 * Passe un compte admin, à la main en base comme en vrai (jamais par l'API),
 * sur yekola_e2e SEULEMENT (nom écrit en dur, comme dans start_api.mjs).
 * Les accès viennent de api/.env ; le mot de passe passe par PGPASSWORD,
 * jamais dans la commande.
 */
export function makeAdmin(email: string) {
  const env = parseEnv(readFileSync(new URL('../../api/.env', import.meta.url), 'utf8'))
  const result = spawnSync(
    'psql',
    [
      '--no-psqlrc',
      '--quiet',
      '--tuples-only',
      '-v',
      'ON_ERROR_STOP=1',
      '-v',
      `email=${email}`,
      '-h',
      env.DB_HOST ?? 'localhost',
      '-p',
      env.DB_PORT ?? '5432',
      '-U',
      env.DB_USER ?? 'postgres',
      '-d',
      'yekola_e2e',
    ],
    {
      input: "update users set role = 'admin' where email = :'email' returning id;",
      env: { ...process.env, PGPASSWORD: env.DB_PASSWORD ?? '' },
      encoding: 'utf8',
    }
  )
  expect(result.status, result.stderr).toBe(0)
  expect(result.stdout.trim(), 'compte introuvable').not.toBe('')
}
