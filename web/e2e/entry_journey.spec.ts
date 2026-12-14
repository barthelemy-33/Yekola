import { expect, test, type Page } from '@playwright/test'
import { createAccount, passLesson, skipOnboarding, uniqueEmail } from './helpers.ts'

/**
 * Parcours d'entrée d'un visiteur, sur le vrai contenu :
 * « Continuer » → onboarding → cours HTML → leçons d'essai.
 */

// Deux vraies leçons (et leurs reprises) par test : plus long que la limite par défaut.
test.describe.configure({ timeout: 120_000 })

/** Visiteur : compte invité, onboarding passé, inscrit au cours HTML, 1re leçon ouverte. */
async function startAsGuest(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Continuer', exact: true }).click()
  await skipOnboarding(page)
  await expect(page).toHaveURL(/\/apprendre$/)
  await page.goto('/cours/html')
  await page.getByRole('button', { name: 'Commencer ce cours' }).click()
  await expect(page.getByRole('heading', { name: 'Tu ne suis pas encore ce cours' })).toHaveCount(0)
  await page.getByRole('button', { name: /prochaine leçon$/ }).click()
  await page.getByRole('link', { name: 'Commencer', exact: true }).click()
  await expect(page).toHaveURL(/\/lecons\/\d+$/)
}

/** Sur le chemin du cours HTML : nombre de leçons terminées. */
async function expectCompleted(page: Page, count: number) {
  await page.goto('/cours/html')
  await expect(page.getByRole('button', { name: /terminée$/ })).toHaveCount(count)
}

test('invité : 2 leçons d’essai, compte obligatoire, inscription avec progression gardée', async ({
  page,
}) => {
  await startAsGuest(page)

  // 1re leçon réussie : on propose le profil, « Plus tard » pour continuer.
  // Un invité ne gagne ni XP ni série.
  await passLesson(page)
  await expect(page.getByTestId('rewards')).toHaveCount(0)
  await expect(
    page.getByRole('heading', { name: "C'est le moment de créer ton profil" })
  ).toBeVisible()
  await page.getByRole('button', { name: 'Plus tard' }).click()
  await page.getByRole('link', { name: 'Leçon suivante' }).click()

  // 2e leçon réussie : le compte devient obligatoire.
  await passLesson(page)
  await expect(page.getByRole('heading', { name: 'Crée ton profil pour continuer' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Leçon suivante' })).toHaveCount(0)

  // Sur le chemin, la 3e leçon demande un profil.
  await page.getByRole('link', { name: 'Retour au chemin' }).click()
  await expect(
    page.getByRole('button', { name: /prochaine leçon, profil nécessaire$/ })
  ).toBeVisible()
  // L'exercice de fin de niveau aussi : jamais pour un invité.
  await expect(
    page.getByRole('button', { name: /^Exercice de fin de niveau.*profil nécessaire$/ })
  ).toBeVisible()

  // Inscription : le compte invité devient un vrai compte.
  await page.getByRole('link', { name: 'Créer un profil' }).first().click()
  await expect(page.getByRole('heading', { name: 'Crée ton compte' })).toBeVisible()
  await page.getByLabel('Ton nom').fill('Grâce Mbuyi')
  await page.getByLabel('Email').fill(uniqueEmail('invite'))
  await page.getByLabel('Mot de passe', { exact: true }).fill('motdepasse123')
  await page.getByRole('button', { name: 'Créer mon compte' }).click()

  // Onboarding déjà fait en invité : pas de retour à /bienvenue.
  await expect(page).not.toHaveURL(/\/(inscription|bienvenue)/)
  await expectCompleted(page, 2)
  await expect(page.getByRole('button', { name: /prochaine leçon$/ })).toBeVisible()
  // Compte créé : ses 2 leçons d'essai lui rapportent leurs XP, et aujourd'hui compte
  const panel = page.getByRole('complementary')
  await expect(panel.getByText('1 jour de suite')).toBeVisible()
  await expect(panel.getByText(/^(20|25|30) XP$/)).toBeVisible()
  await expect(page.getByRole('button', { name: /profil nécessaire$/ })).toHaveCount(0)
})

test('invité : connexion à un compte existant, sa leçon d’essai y est fusionnée', async ({
  page,
  request,
}) => {
  // Compte créé dans un autre contexte : la session invitée du navigateur n'est pas touchée.
  const email = uniqueEmail('fusion')
  await createAccount(request, { fullName: 'Paul Ilunga', email, password: 'motdepasse123' })

  await startAsGuest(page)
  await passLesson(page)
  await expect(
    page.getByRole('heading', { name: "C'est le moment de créer ton profil" })
  ).toBeVisible()
  await page.getByRole('button', { name: 'Plus tard' }).click()
  await page.getByRole('link', { name: 'Retour au chemin' }).click()

  // La carte invité du chemin mène à la connexion.
  await page.getByRole('link', { name: 'Se connecter' }).first().click()
  await expect(page).toHaveURL(/\/connexion/)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe', { exact: true }).fill('motdepasse123')
  await page.getByRole('button', { name: 'Me connecter' }).click()

  // L'onboarding de l'invité est repris : on arrive dans l'app.
  await expect(page).not.toHaveURL(/\/(connexion|bienvenue)/)
  await expectCompleted(page, 1)
  await expect(page.getByText("Ta progression n'est gardée que sur cet appareil")).toHaveCount(0)
})
