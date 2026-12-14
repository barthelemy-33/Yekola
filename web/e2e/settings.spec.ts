import { expect, test, type Page } from '@playwright/test'
import { clearMailbox, createAccount, readCode, skipOnboarding, uniqueEmail } from './helpers.ts'

/**
 * Réglages (F6), avec un vrai compte : nom, mot de passe, email (vérifié
 * avec le code reçu), mot de passe oublié depuis les réglages, suppression.
 */

test.describe.configure({ timeout: 120_000 })

const PASSWORD = 'motdepasse123'

async function login(page: Page, email: string, password: string) {
  await page.goto('/connexion')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Me connecter' }).click()
}

async function newStudent(page: Page, name: string) {
  const email = uniqueEmail(name)
  await createAccount(page.request, { fullName: 'Awa Mbuyi', email, password: PASSWORD })
  await login(page, email, PASSWORD)
  await skipOnboarding(page)
  await expect(page).toHaveURL(/\/apprendre$/)
  return email
}

async function openSettings(page: Page) {
  await page.goto('/profil')
  await page.getByRole('link', { name: 'Réglages' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Réglages' })).toBeVisible()
}

/** Tape un code à 6 chiffres dans les cases. */
async function typeCode(page: Page, code: string) {
  await page.getByLabel('Chiffre 1 sur 6').click()
  await page.keyboard.type(code)
}

test('nom, mot de passe puis email : enregistrés, et reconnexion avec le nouveau mot de passe', async ({
  page,
}) => {
  const email = await newStudent(page, 'reglages')
  await openSettings(page)

  // Nom
  const profile = page.getByRole('region', { name: 'Profil' })
  await profile.getByLabel('Ton nom').fill('Awa Kabeya')
  await profile.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(profile.getByText('Nom enregistré.')).toBeVisible()

  // Mot de passe
  const password = page.getByRole('region', { name: 'Mot de passe' })
  await password.getByRole('button', { name: 'Changer mon mot de passe' }).click()
  await password.getByLabel('Ton mot de passe actuel', { exact: true }).fill(PASSWORD)
  await password.getByLabel('Nouveau mot de passe', { exact: true }).fill('nouveau12345')
  await password
    .getByLabel('Confirme le nouveau mot de passe', { exact: true })
    .fill('nouveau12345')
  await password.getByRole('button', { name: 'Changer le mot de passe' }).click()
  await expect(password.getByText(/Mot de passe changé/)).toBeVisible()

  // Email : changé avec le nouveau mot de passe, puis vérifié avec le code reçu
  const newEmail = uniqueEmail('nouvel-email')
  await clearMailbox(page.request)
  const card = page.getByRole('region', { name: 'Email' })
  await card.getByRole('button', { name: "Changer d'email" }).click()
  await card.getByLabel('Nouvel email').fill(newEmail)
  await card.getByLabel('Ton mot de passe actuel', { exact: true }).fill('nouveau12345')
  await card.getByRole('button', { name: "Changer l'email" }).click()
  await expect(card.getByText(/Email changé/)).toBeVisible()
  await expect(card.getByTestId('email-status')).toHaveText('Pas encore vérifié')
  await typeCode(page, await readCode(page.request, newEmail))
  await expect(card.getByTestId('email-status')).toHaveText('Vérifié')

  // Déconnexion, puis : l'ancien mot de passe et l'ancien email ne marchent plus
  await page.getByRole('button', { name: 'Déconnexion' }).click()
  await expect(page).toHaveURL(/\/$/)
  await login(page, email, PASSWORD)
  await expect(page.getByRole('alert')).toBeVisible()
  await login(page, newEmail, 'nouveau12345')
  await expect(page).toHaveURL(/\/apprendre$/)
  await page.goto('/profil')
  await expect(page.getByText('Awa Kabeya')).toBeVisible()
})

test('mot de passe oublié depuis les réglages, puis suppression du compte', async ({ page }) => {
  const email = await newStudent(page, 'suppression')
  await openSettings(page)

  // « Mot de passe oublié » connecté : prévenu, email déjà rempli
  await page.goto('/mot-de-passe-oublie')
  await expect(page.getByRole('heading', { name: 'Changer mon mot de passe' })).toBeVisible()
  await expect(
    page.getByText('Tu seras déconnecté, puis tu te reconnecteras avec ton nouveau mot de passe.')
  ).toBeVisible()
  await clearMailbox(page.request)
  await page.getByRole('button', { name: 'Recevoir le code' }).click()
  await typeCode(page, await readCode(page.request, email))
  await page.getByLabel('Nouveau mot de passe', { exact: true }).fill('oublie12345')
  await page.getByRole('button', { name: 'Changer le mot de passe' }).click()
  await expect(page).toHaveURL(/\/connexion$/)
  await expect(page.getByLabel('Email')).toHaveValue(email)
  await page.getByLabel('Mot de passe', { exact: true }).fill('oublie12345')
  await page.getByRole('button', { name: 'Me connecter' }).click()
  await expect(page).toHaveURL(/\/apprendre$/)

  // Suppression, en deux temps
  await openSettings(page)
  const danger = page.getByRole('region', { name: 'Supprimer mon compte' })
  await danger.getByRole('button', { name: 'Supprimer mon compte' }).click()
  await danger.getByLabel('Ton mot de passe actuel', { exact: true }).fill('oublie12345')
  await danger.getByRole('button', { name: 'Supprimer définitivement' }).click()
  await expect(page.getByText('Ton compte a été supprimé.')).toBeVisible()
  await expect(page).toHaveURL(/\/$/)

  // Le compte n'existe plus
  await login(page, email, 'oublie12345')
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page).toHaveURL(/\/connexion/)
})
