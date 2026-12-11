import { expect, test, type Page } from '@playwright/test'
import { createAccount, uniqueEmail } from './helpers.ts'

/**
 * Élève inscrit au cours HTML : première leçon, sur le vrai contenu.
 * Lecture des étapes, puis QCM. Premier passage : on touche toujours la
 * première réponse, et on note la bonne réponse donnée par le serveur.
 * Si ce passage échoue, « Réessayer » puis toutes les bonnes réponses.
 * À la fin : leçon réussie, la leçon suivante s'ouvre.
 */

/** Bonne réponse de chaque question (texte de la question → texte de la réponse). */
type Answers = Map<string, string>

async function readSteps(page: Page) {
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
async function playQuiz(page: Page, answers: Answers) {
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

  await expect(page.getByText('100 %')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Parfait, aucune erreur !' })).toBeVisible()
  await page.getByRole('link', { name: 'Leçon suivante' }).click()
  await expect(page).not.toHaveURL(firstUrl)
  await expect(page.getByText('Étape 1 sur', { exact: false })).toBeVisible()

  // Sur le chemin : la leçon suivante est « Continuer » (déjà ouverte).
  await page.getByRole('link', { name: 'Quitter la leçon' }).click()
  await expect(page).toHaveURL(/\/cours\/html$/)
  await expect(page.getByRole('button', { name: /prochaine leçon$/ })).toBeVisible()
  await expect(page.getByText('Continuer', { exact: true }).first()).toBeVisible()
})
