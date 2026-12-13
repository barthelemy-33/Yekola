import { readFileSync } from 'node:fs'
import { devices, expect, test, type Page } from '@playwright/test'
import { createAccount, readCode, skipOnboarding, uniqueEmail } from './helpers.ts'

/**
 * Exercice de fin de niveau (F5), dans un vrai navigateur :
 * - HTML débutant : email à vérifier depuis l'exercice, 1re soumission
 *   incomplète (ratée), puis la vraie solution du contenu (lue ici, côté
 *   Node, jamais envoyée au navigateur par l'API) → réussi, 30 XP, niveau
 *   sauté par test, niveau suivant ouvert sur le chemin ;
 * - JS : une boucle sans fin ne bloque pas l'onglet (« Arrêter », délai) ;
 * - téléphone : la barre de symboles reste au-dessus du clavier.
 */

test.describe.configure({ timeout: 120_000 })

const PASSWORD = 'motdepasse123'

/** Solution de l'exercice d'un fichier de contenu (le dernier `solution: \`…\``). */
function contentSolution(course: string, level: string): string {
  const path = new URL(`../../api/content/fr/${course}/${level}.ts`, import.meta.url)
  const source = readFileSync(path, 'utf8')
  const matches = [...source.matchAll(/solution: `((?:[^`\\]|\\.)*)`/g)]
  const last = matches.at(-1)
  if (!last) {
    throw new Error(`Pas de solution dans ${course}/${level}`)
  }
  return last[1]!.replaceAll('\\`', '`')
}

async function login(page: Page, email: string) {
  await page.goto('/connexion')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Me connecter' }).click()
  await skipOnboarding(page)
  await expect(page).toHaveURL(/\/apprendre$/)
}

/** Commence un cours et renvoie l'id de l'exercice de son niveau débutant. */
async function startCourse(page: Page, slug: string): Promise<number> {
  await page.goto(`/cours/${slug}`)
  await page.getByRole('button', { name: 'Commencer ce cours' }).click()
  await expect(page.getByRole('heading', { name: 'Tu ne suis pas encore ce cours' })).toHaveCount(0)
  const plan = await page.request.get(`/api/courses/${slug}`)
  const body = (await plan.json()) as { data: { levels: { exercise: { id: number } }[] } }
  return body.data.levels[0]!.exercise.id
}

/** Email vérifié par l'API (code lu dans Mailpit). */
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

/** Remplace tout le code de l'éditeur, comme un élève qui colle son code. */
async function replaceCode(page: Page, code: string) {
  const editor = page.getByRole('textbox', { name: /^Ton code/ })
  await editor.click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.press('Delete')
  await page.keyboard.insertText(code)
}

test('HTML : vérifier son email, rater, puis réussir avec la vraie solution (saut de niveau)', async ({
  page,
}) => {
  const email = uniqueEmail('exercice')
  await createAccount(page.request, { fullName: 'Awa Mbuyi', email, password: PASSWORD })
  await login(page, email)
  const exerciseId = await startCourse(page, 'html')

  // Email pas encore vérifié : la carte s'affiche dans l'exercice
  await page.goto(`/exercices/${exerciseId}`)
  const card = page.getByTestId('verify-card')
  await expect(card.getByRole('heading', { name: 'Vérifie ton email' })).toBeVisible()
  await expect(card.getByRole('button', { name: 'Renvoyer le code' })).toBeVisible()
  await expect(card.getByRole('button', { name: 'Mauvais email ? Le changer' })).toBeVisible()
  const code = await readCode(page.request, email)
  await card.getByRole('textbox').first().click()
  await page.keyboard.type(code)
  await expect(page.getByRole('heading', { name: 'La page de ma boutique' })).toBeVisible()

  // 1re soumission incomplète : ratée, avec les indices, sans solution
  await replaceCode(page, '<h1>Pagnes Mama Grâce</h1>')
  await page.getByRole('button', { name: 'Vérifier' }).click()
  const result = page.getByTestId('exercise-result')
  await expect(result.getByRole('heading', { name: /^Presque !/ })).toBeVisible()
  await expect(result.getByText(/^raté :/).first()).toBeVisible()
  await expect(result.getByText('Pagnes de qualité')).toHaveCount(0)

  // La vraie solution du contenu
  await result.getByRole('button', { name: 'Réessayer' }).click()
  await replaceCode(page, contentSolution('html', 'debutant'))
  await page.getByRole('button', { name: 'Vérifier' }).click()
  await expect(result.getByRole('heading', { name: 'Exercice réussi !' })).toBeVisible()
  await expect(result.getByTestId('score')).toHaveText('100 %')
  await expect(result.getByText('Tu as sauté le niveau par test !')).toBeVisible()
  await expect(result.getByText(/^Niveau débloqué : /)).toBeVisible()
  await expect(result.getByTestId('xp-gained')).toHaveText(/\+30 XP/)
  await expect(result.getByText('Série : 1 jour de suite !')).toBeVisible()

  // Sur le chemin : niveau validé par test, le niveau suivant est ouvert
  await result.getByRole('link', { name: 'Retour au chemin' }).click()
  await expect(page.getByText('Validé par test')).toBeVisible()
  const plan = await page.request.get('/api/courses/html')
  const body = (await plan.json()) as {
    data: { levels: { status: string; validationMethod: string | null }[] }
  }
  expect(body.data.levels[0]).toMatchObject({
    status: 'validated',
    validationMethod: 'saute_par_test',
  })
  expect(body.data.levels[1]!.status).toBe('open')
})

test('JS : une boucle sans fin ne bloque pas l’onglet (« Arrêter », puis délai maximum)', async ({
  page,
}) => {
  const email = uniqueEmail('boucle')
  await createAccount(page.request, { fullName: 'Awa Mbuyi', email, password: PASSWORD })
  await login(page, email)
  await verifyByApi(page, email)
  const exerciseId = await startCourse(page, 'js')
  await page.goto(`/exercices/${exerciseId}`)
  await expect(page.getByRole('textbox', { name: /^Ton code/ })).toBeVisible()

  // Le code tourne vraiment (Worker dans l'iframe isolée)
  const output = page.getByTestId('console')
  const status = page.getByTestId('console-status')
  await replaceCode(page, 'console.log("Bonjour", 2 + 3)\nconsole.log([1, 2])')
  await page.getByRole('button', { name: 'Lancer le code' }).click()
  await expect(output.getByText('Bonjour 5')).toBeVisible()
  await expect(output.getByText('[1,2]')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Lancer le code' })).toBeVisible()

  // Boucle sans fin : la page répond toujours, « Arrêter » coupe tout de suite
  await replaceCode(page, 'console.log("avant")\nwhile (true) {}')
  await page.getByRole('button', { name: 'Lancer le code' }).click()
  await expect(output.getByText('avant')).toBeVisible()
  await expect(status).toHaveText('Ton code tourne…')
  await page.getByRole('button', { name: 'Arrêter' }).click()
  await expect(status).toHaveText('Arrêté.')
  await expect(page.getByTestId('runner-frame')).toHaveCount(0)
  // L'onglet n'est pas bloqué : on écrit encore dans l'éditeur
  await page.getByRole('textbox', { name: /^Ton code/ }).click()

  // Sans « Arrêter » : coupé au bout du délai
  await page.getByRole('button', { name: 'Lancer le code' }).click()
  await expect(status).toHaveText(/^Arrêté au bout de 3 s/, { timeout: 6000 })
  await expect(page.getByTestId('runner-frame')).toHaveCount(0)
  const started = Date.now()
  await page.evaluate(() => 1 + 1)
  expect(Date.now() - started).toBeLessThan(1000)
})

// Écran et doigt d'un Pixel 7, dans le même Chrome que les autres tests
const pixel = { ...devices['Pixel 7'] }
Reflect.deleteProperty(pixel, 'defaultBrowserType')

test.describe('téléphone', () => {
  test.use(pixel)

  test('la barre de symboles reste au-dessus du clavier, et pas d’autocorrection', async ({
    page,
  }) => {
    // Clavier simulé : il réduit la zone visible (visualViewport), pas la page
    await page.addInitScript(() => {
      // Exécuté dans la page (pas de types du DOM dans les tests e2e)
      const win = globalThis as unknown as {
        innerHeight: number
        innerWidth: number
        openKeyboard?: (height: number) => void
      }
      const fake = Object.assign(new EventTarget(), {
        height: win.innerHeight,
        width: win.innerWidth,
        offsetTop: 0,
        offsetLeft: 0,
        pageTop: 0,
        pageLeft: 0,
        scale: 1,
      })
      Object.defineProperty(globalThis, 'visualViewport', { value: fake, configurable: true })
      win.openKeyboard = (height: number) => {
        fake.height = win.innerHeight - height
        fake.dispatchEvent(new Event('resize'))
      }
    })
    const email = uniqueEmail('telephone')
    await createAccount(page.request, { fullName: 'Awa Mbuyi', email, password: PASSWORD })
    await login(page, email)
    await verifyByApi(page, email)
    const exerciseId = await startCourse(page, 'html')
    await page.goto(`/exercices/${exerciseId}`)

    const editor = page.getByRole('textbox', { name: /^Ton code/ })
    await expect(editor).toHaveAttribute('autocorrect', 'off')
    await expect(editor).toHaveAttribute('autocapitalize', 'off')
    await expect(editor).toHaveAttribute('spellcheck', 'false')

    await editor.tap()
    const keyboardHeight = 320
    await page.evaluate((height) => {
      ;(globalThis as unknown as { openKeyboard: (h: number) => void }).openKeyboard(height)
    }, keyboardHeight)

    const bar = page.getByRole('toolbar', { name: 'Symboles' })
    await expect(bar).toHaveAttribute('data-docked', 'true')
    const box = await bar.boundingBox()
    const screenHeight = page.viewportSize()!.height
    expect(box).not.toBeNull()
    // Bas de la barre = haut du clavier ; toute la barre est dans la zone visible
    expect(Math.abs(box!.y + box!.height - (screenHeight - keyboardHeight))).toBeLessThan(2)
    expect(box!.y).toBeGreaterThan(0)

    // Un symbole touché s'écrit dans le code, le clavier reste ouvert (focus gardé)
    await page.keyboard.press('ControlOrMeta+End')
    await bar.getByRole('button', { name: 'Insérer <' }).tap()
    await bar.getByRole('button', { name: 'Insérer /' }).tap()
    await expect(editor).toBeFocused()
    await expect(editor).toContainText('</')

    // Guillemets courbes tapés (clavier « intelligent ») : droits dans le code
    await page.keyboard.insertText('“x”')
    await expect(editor).toContainText('"x"')
    await expect(editor).not.toContainText('“')
  })
})
