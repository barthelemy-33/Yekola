import { expect, test, type Page } from '@playwright/test'
import { createAccount, readCode, readSteps, skipOnboarding, uniqueEmail } from './helpers.ts'

/**
 * App installable et hors ligne (F7), sur l'app CONSTRUITE (projet « pwa ») :
 * le service worker garde l'app et des copies de lectures ; hors ligne,
 * l'élève relit ses leçons et code dans l'éditeur, mais le QCM et la
 * vérification attendent le serveur, seul juge. La déconnexion efface les copies.
 */

test.describe.configure({ timeout: 180_000 })

const PASSWORD = 'motdepasse123'
const API_CACHE = 'yekola-api-v1'

type Win = {
  navigator: { serviceWorker: { controller: unknown } }
  caches: {
    has: (name: string) => Promise<boolean>
    open: (name: string) => Promise<{ keys: () => Promise<{ url: string }[]> }>
  }
}

/** Adresses gardées dans les copies de l'API (chemins). */
async function cachedPaths(page: Page): Promise<string[]> {
  return page.evaluate(async (name) => {
    const win = globalThis as unknown as Win
    if (!(await win.caches.has(name))) {
      return []
    }
    const cache = await win.caches.open(name)
    const paths = []
    for (const request of await cache.keys()) {
      paths.push(new URL(request.url).pathname)
    }
    return paths
  }, API_CACHE)
}

async function verifyByApi(page: Page, email: string) {
  const code = await readCode(page.request, email)
  const csrf = await page.request.get('/api/csrf-token')
  const { token } = (await csrf.json()) as { token: string }
  const response = await page.request.post('/api/account/email/verify', {
    headers: { 'X-CSRF-TOKEN': token, 'Accept': 'application/json' },
    data: { code },
  })
  expect(response.status()).toBe(200)
}

test('manifest et icônes : l’app est installable', async ({ page }) => {
  const response = await page.request.get('/manifest.webmanifest')
  expect(response.status()).toBe(200)
  const manifest = (await response.json()) as {
    name: string
    display: string
    start_url: string
    icons: { src: string; sizes: string; purpose: string }[]
  }
  expect(manifest.name).toBe('Yekola')
  expect(manifest.display).toBe('standalone')
  expect(manifest.start_url).toBe('/apprendre')
  const purposes = []
  for (const icon of manifest.icons) {
    purposes.push(`${icon.sizes} ${icon.purpose}`)
    const file = await page.request.get(icon.src)
    expect(file.status(), icon.src).toBe(200)
    expect(file.headers()['content-type']).toBe('image/png')
  }
  expect(purposes).toEqual(['192x192 any', '512x512 any', '512x512 maskable'])

  await page.goto('/')
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    'href',
    '/manifest.webmanifest'
  )
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
    'href',
    '/apple-touch-icon.png'
  )
})

test('hors ligne : relire la prochaine leçon, coder ; QCM et vérification attendent le serveur', async ({
  page,
  context,
}) => {
  const email = uniqueEmail('pwa')
  await createAccount(page.request, { fullName: 'Awa Mbuyi', email, password: PASSWORD })

  // Première visite : le service worker s'installe et prend la page en main
  await page.goto('/connexion')
  await page.waitForFunction(() => {
    const win = globalThis as unknown as Win
    return win.navigator.serviceWorker.controller !== null
  })
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Me connecter' }).click()
  await skipOnboarding(page)
  await expect(page).toHaveURL(/\/apprendre$/)
  await verifyByApi(page, email)

  // Commencer le cours : le chemin garde la prochaine leçon (jamais ouverte)
  await page.goto('/cours/html')
  await page.getByRole('button', { name: 'Commencer ce cours' }).click()
  await expect(page.getByRole('heading', { name: 'Tu ne suis pas encore ce cours' })).toHaveCount(0)
  await expect
    .poll(async () => {
      const paths = await cachedPaths(page)
      return paths.some((path) => /^\/api\/lessons\/\d+$/.test(path))
    })
    .toBe(true)
  const plan = await page.request.get('/api/courses/html')
  const body = (await plan.json()) as { data: { levels: { exercise: { id: number } }[] } }
  const exerciseId = body.data.levels[0]!.exercise.id

  // Exercice ouvert une fois en ligne : l'éditeur est gardé à son premier usage
  await page.goto(`/exercices/${exerciseId}`)
  await expect(page.getByRole('textbox', { name: /^Ton code/ })).toBeVisible()
  await page.goto('/cours/html')
  await expect(page.getByRole('button', { name: /prochaine leçon$/ })).toBeVisible()

  // Plus de réseau
  await context.setOffline(true)

  // L'app s'ouvre quand même (rechargée sans réseau), avec le bandeau
  await page.reload()
  await expect(page.getByText(/^Hors ligne · données du/)).toBeVisible()
  await page.getByRole('button', { name: /prochaine leçon$/ }).click()
  await page.getByRole('link', { name: 'Commencer', exact: true }).click()
  await expect(page).toHaveURL(/\/lecons\/\d+$/)
  const lessonUrl = page.url()

  // La leçon préchargée se relit ; le QCM, lui, attend le serveur
  await readSteps(page)
  await expect(
    page.getByText(
      "Tu es hors ligne. Le QCM a besoin d'internet pour être corrigé : reconnecte-toi, puis réessaie."
    )
  ).toBeVisible()
  await expect(page.getByText(/^Question 1 sur/)).toHaveCount(0)

  // Exercice : on code et on voit l'aperçu ; « Vérifier » ne note rien
  await page.goto(`/exercices/${exerciseId}`)
  const editor = page.getByRole('textbox', { name: /^Ton code/ })
  await editor.click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.press('Delete')
  await page.keyboard.insertText('<h1>Hors ligne</h1>')
  await page.getByRole('button', { name: 'Vérifier' }).click()
  await expect(
    page.getByText(
      "Tu es hors ligne : la vérification a besoin d'internet. Ton code est gardé sur ce téléphone."
    )
  ).toBeVisible()
  await expect(page.getByTestId('exercise-result')).toHaveCount(0)
  await expect(editor).toContainText('<h1>Hors ligne</h1>')

  // De retour en ligne : le QCM démarre, corrigé par le serveur
  await context.setOffline(false)
  await page.goto(lessonUrl)
  await readSteps(page)
  await expect(page.getByText(/^Question 1 sur \d+$/)).toBeVisible()
  await expect(page.getByText(/^Hors ligne/)).toHaveCount(0)

  // Déconnexion : plus aucune copie de l'API sur l'appareil
  expect((await cachedPaths(page)).length).toBeGreaterThan(0)
  await page.goto('/reglages')
  await page.getByRole('button', { name: 'Déconnexion' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect.poll(() => cachedPaths(page)).toEqual([])
})
