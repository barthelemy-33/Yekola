import { expect, test } from '@playwright/test'
import { uniqueEmail } from './helpers.ts'

/**
 * Visiteur : catalogue → aperçu du chemin HTML → « Crée un profil » →
 * inscription → onboarding → « Mon cours » rouvre HTML → s'inscrire au cours
 * → la prochaine leçon s'ouvre (« arrive bientôt » en attendant F4).
 */
test('du catalogue au chemin du cours, de visiteur à élève', async ({ page }) => {
  await page.goto('/cours')
  await expect(page.getByRole('heading', { name: 'Cours', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Programmation' })).toBeVisible()
  for (const title of ['HTML', 'CSS', 'JavaScript']) {
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
  }

  // Aperçu du chemin, sans compte.
  await page.getByRole('link', { name: 'Commencer le cours HTML' }).click()
  await expect(page).toHaveURL(/\/cours\/html$/)
  const next = page.getByRole('button', { name: /prochaine leçon$/ })
  await expect(next).toBeVisible()
  await expect(next).toBeInViewport()
  await expect(page.getByText('HTML · Niveau débutant')).toBeVisible()

  // Guide du niveau.
  await page.getByRole('button', { name: 'Guide' }).click()
  await expect(page.getByRole('dialog', { name: 'Rappel du niveau' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)

  // Toucher la prochaine leçon : il faut un profil.
  await next.click()
  await page.getByRole('link', { name: 'Créer un compte' }).last().click()
  await expect(page.getByRole('heading', { name: 'Crée ton compte' })).toBeVisible()
  await page.getByLabel('Ton nom').fill('Mado Kabeya')
  await page.getByLabel('Email').fill(uniqueEmail('chemin'))
  await page.getByLabel('Mot de passe', { exact: true }).fill('motdepasse123')
  await page.getByRole('button', { name: 'Créer mon compte' }).click()

  await expect(page).toHaveURL(/\/bienvenue$/)
  for (let question = 1; question <= 4; question++) {
    await expect(page.getByText(`Question ${question} sur 4`)).toBeVisible()
    await page.getByRole('button', { name: 'Passer' }).click()
  }

  // « Mon cours » : le cours ouvert avant l'inscription, pas encore suivi.
  await expect(page).toHaveURL(/\/apprendre$/)
  await expect(page.getByRole('heading', { name: 'Tu ne suis pas encore ce cours' })).toBeVisible()
  await page.getByRole('button', { name: 'Commencer ce cours' }).click()
  await expect(page.getByRole('heading', { name: 'Tu ne suis pas encore ce cours' })).toHaveCount(0)

  await page.getByRole('button', { name: /prochaine leçon$/ }).click()
  await page.getByRole('link', { name: 'Commencer', exact: true }).click()
  await expect(page).toHaveURL(/\/lecons\/\d+$/)
  await expect(page.getByRole('heading', { name: 'La leçon arrive bientôt' })).toBeVisible()

  // Le catalogue montre maintenant le cours suivi.
  await page.goto('/cours')
  await expect(page.getByRole('link', { name: 'Continuer le cours HTML' })).toBeVisible()
})
