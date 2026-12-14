import { expect, test } from '@playwright/test'
import { createAccount, passLesson, skipOnboarding, uniqueEmail } from './helpers.ts'

/**
 * XP et série, calculés par le serveur : un élève réussit sa première leçon,
 * voit ses XP et sa série, puis choisit un objectif de série dans son profil.
 */

test.describe.configure({ timeout: 120_000 })

test('élève : leçon réussie → XP et série 1, puis objectif de 7 jours', async ({ page }) => {
  const email = uniqueEmail('serie')
  await createAccount(page.request, { fullName: 'Awa Mbuyi', email, password: 'motdepasse123' })
  await page.goto('/connexion')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe', { exact: true }).fill('motdepasse123')
  await page.getByRole('button', { name: 'Me connecter' }).click()
  await skipOnboarding(page)
  await expect(page).toHaveURL(/\/apprendre$/)

  await page.goto('/cours/html')
  await page.getByRole('button', { name: 'Commencer ce cours' }).click()
  await expect(page.getByRole('heading', { name: 'Tu ne suis pas encore ce cours' })).toHaveCount(0)
  // Grand écran : carte « Ma série » dans le panneau, pas encore de série
  const panel = page.getByRole('complementary')
  await expect(panel.getByText('0 jour de suite')).toBeVisible()
  await expect(panel.getByText('0 XP')).toBeVisible()

  await page.getByRole('button', { name: /prochaine leçon$/ }).click()
  await page.getByRole('link', { name: 'Commencer', exact: true }).click()
  await passLesson(page)

  // XP de la réussite (10, ou 15 si le QCM qui l'a validée était parfait)
  const rewards = page.getByTestId('rewards')
  await expect(rewards.getByTestId('xp-gained')).toHaveText(/\+1[05] XP/)
  await expect(rewards.getByText('Série : 1 jour de suite !')).toBeVisible()

  await page.getByRole('link', { name: 'Retour au chemin' }).click()
  await expect(panel.getByText('1 jour de suite')).toBeVisible()
  await expect(panel.getByText('Journée faite, reviens demain !')).toBeVisible()
  await expect(panel.getByText(/^1[05] XP$/)).toBeVisible()

  // Objectif de série, choisi dans le profil
  await panel.getByRole('link', { name: 'Choisir un objectif de série' }).click()
  await expect(page).toHaveURL(/\/profil#objectif$/)
  await page.getByRole('button', { name: '7 jours' }).click()
  await expect(page.getByText('Objectif enregistré.')).toBeVisible()

  await page.goto('/cours/html')
  await expect(page.getByRole('progressbar', { name: 'Objectif : 1 sur 7 jours' })).toBeVisible()
})
