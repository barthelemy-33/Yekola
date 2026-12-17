import { expect, test } from '@playwright/test'
import { createAccount, playQuiz, readSteps, uniqueEmail, type Answers } from './helpers.ts'

/**
 * Élève inscrit au cours HTML : première leçon, sur le vrai contenu.
 * Lecture des étapes, puis QCM. Premier passage : on touche toujours la
 * première réponse, et on note la bonne réponse donnée par le serveur.
 * Si ce passage échoue, « Réessayer » puis toutes les bonnes réponses.
 * À la fin : leçon réussie, la leçon suivante s'ouvre.
 */

test('première leçon HTML : étapes, QCM corrigé par le serveur, leçon suivante', async ({
  page,
}) => {
  const email = uniqueEmail('lecon')
  await createAccount(page.request, { fullName: 'Mado Kabeya', email, password: 'motdepasse123' })
  await page.goto('/connexion')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe', { exact: true }).fill('motdepasse123')
  await page.getByRole('button', { name: 'Me connecter' }).click()
  // Onboarding (compte créé par l'API) : on passe les 4 questions.
  await expect(page).toHaveURL(/\/bienvenue$/)
  for (let question = 1; question <= 4; question++) {
    await expect(page.getByText(`Question ${question} sur 4`)).toBeVisible()
    await page.getByRole('button', { name: 'Passer' }).click()
  }
  await expect(page).toHaveURL(/\/apprendre$/)
  await page.goto('/cours/html')
  await page.getByRole('button', { name: 'Commencer ce cours' }).click()
  await expect(page.getByRole('heading', { name: 'Tu ne suis pas encore ce cours' })).toHaveCount(0)

  const next = page.getByRole('button', { name: /prochaine leçon$/ })
  await next.click()
  await page.getByRole('link', { name: 'Commencer', exact: true }).click()
  await expect(page).toHaveURL(/\/lecons\/\d+$/)
  const firstUrl = page.url()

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

  // Les réponses sont mélangées par le serveur : le premier passage peut déjà
  // réussir (80 % ou plus) sans être parfait.
  await expect(
    page
      .getByRole('heading', { name: 'Parfait, aucune erreur !' })
      .or(page.getByRole('heading', { name: 'Leçon réussie !' }))
  ).toBeVisible()
  await page.getByRole('link', { name: 'Leçon suivante' }).click()
  await expect(page).not.toHaveURL(firstUrl)
  await expect(page.getByText('Étape 1 sur', { exact: false })).toBeVisible()

  // Sur le chemin : la leçon suivante est « Continuer » (déjà ouverte).
  await page.getByRole('link', { name: 'Quitter la leçon' }).click()
  await expect(page).toHaveURL(/\/cours\/html$/)
  await expect(page.getByRole('button', { name: /prochaine leçon$/ })).toBeVisible()
  await expect(page.getByText('Continuer', { exact: true }).first()).toBeVisible()
})
