import { devices, expect, test } from '@playwright/test'
import { createAccount, makeAdmin, skipOnboarding, uniqueEmail } from './helpers.ts'

/**
 * Page Stats admin, sur un écran de téléphone : un élève ne la voit pas
 * (ni dans le menu, ni par l'adresse, et l'API répond 403) ; passé admin en
 * base, il a « Stats » dans la barre du bas et la page tient dans l'écran.
 */

// Écran d'un Pixel 7, dans le même Chrome que les autres tests
const pixel = { ...devices['Pixel 7'] }
Reflect.deleteProperty(pixel, 'defaultBrowserType')
test.use(pixel)

const PASSWORD = 'motdepasse123'

test('élève : pas de Stats ; admin : Stats dans la barre du bas, page lisible', async ({
  page,
}) => {
  const email = uniqueEmail('stats')
  await createAccount(page.request, { fullName: 'Awa Mbuyi', email, password: PASSWORD })
  await page.goto('/connexion')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Me connecter' }).click()
  await skipOnboarding(page)
  await expect(page).toHaveURL(/\/apprendre$/)

  // Élève : ni entrée dans le menu, ni page, et le serveur refuse
  const nav = page.getByRole('navigation', { name: 'Navigation principale' })
  await expect(nav.getByRole('link', { name: 'Profil' })).toBeVisible()
  await expect(nav.getByRole('link', { name: 'Stats' })).toHaveCount(0)
  await page.goto('/admin/stats')
  await expect(page.getByRole('heading', { name: 'Page introuvable' })).toBeVisible()
  expect((await page.request.get('/api/admin/stats')).status()).toBe(403)

  // Passé admin à la main en base : « Stats » apparaît après rechargement
  makeAdmin(email)
  await page.goto('/apprendre')
  await nav.getByRole('link', { name: 'Stats' }).click()
  await expect(page).toHaveURL(/\/admin\/stats$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Statistiques' })).toBeVisible()
  await expect(nav.getByRole('link', { name: 'Stats' })).toHaveAttribute('aria-current', 'page')

  for (const title of [
    "Vue d'ensemble",
    'Inscriptions',
    'Invités',
    'Cours',
    "Où les élèves s'arrêtent",
    'QCM les plus ratés',
    'Questions les plus manquées',
    'Onboarding',
  ]) {
    await expect(page.getByRole('region', { name: title })).toBeVisible()
  }

  // Au moins ce compte, inscrit aujourd'hui
  const signups = page.getByRole('region', { name: 'Inscriptions' })
  await expect(signups.getByRole('img', { name: /^Inscriptions par jour/ })).toBeVisible()
  await expect(signups.getByText(/^Total : [1-9]/)).toBeVisible()
  await signups.getByRole('button', { name: '12 semaines' }).click()
  await expect(signups.getByRole('img', { name: /^Inscriptions par semaine/ })).toBeVisible()

  // Tout tient dans la largeur du téléphone : pas de défilement de côté
  const overflow = await page.evaluate(() => {
    const win = globalThis as unknown as {
      document: { documentElement: { scrollWidth: number; clientWidth: number } }
    }
    const root = win.document.documentElement
    return root.scrollWidth - root.clientWidth
  })
  expect(overflow).toBeLessThanOrEqual(0)
})
