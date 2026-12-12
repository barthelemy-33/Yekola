import { expect, test } from '@playwright/test'
import { clearMailbox, createAccount, readCode, uniqueEmail } from './helpers.ts'

test.beforeEach(async ({ request }) => {
  await clearMailbox(request)
})

test("inscription → onboarding → cours, puis vérification de l'email", async ({
  page,
  request,
}) => {
  const email = uniqueEmail('inscription')

  await page.goto('/')
  await page.getByRole('link', { name: 'Créer un compte' }).click()
  await expect(page.getByRole('heading', { name: 'Crée ton compte' })).toBeVisible()
  await page.getByLabel('Ton nom').fill('Mado Kabeya')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe', { exact: true }).fill('motdepasse123')
  await page.getByRole('button', { name: 'Créer mon compte' }).click()

  // Onboarding : une réponse, puis on passe le reste.
  await expect(page).toHaveURL(/\/bienvenue$/)
  await page.getByRole('button', { name: 'Trouver un emploi' }).click()
  await page.getByRole('button', { name: 'Continuer' }).click()
  for (let question = 2; question <= 4; question++) {
    await expect(page.getByText(`Question ${question} sur 4`)).toBeVisible()
    await page.getByRole('button', { name: 'Passer' }).click()
  }

  // Le cours, avec le bandeau (sans blocage).
  await expect(page).toHaveURL(/\/apprendre$/)
  await expect(page.getByRole('heading', { name: 'Bonjour Mado Kabeya !' })).toBeVisible()
  await page.getByRole('link', { name: 'Vérifier' }).click()

  // Code reçu à l'inscription, lu dans Mailpit et collé.
  const code = await readCode(request, email)
  await page.getByLabel('Chiffre 1 sur 6').click()
  await page.keyboard.insertText(code)
  await expect(page).toHaveURL(/\/apprendre$/)
  await expect(page.getByText('Vérifie ton email pour pouvoir faire les exercices.')).toHaveCount(0)
})

test('mauvais mot de passe : message clair, on reste sur la connexion', async ({
  page,
  request,
}) => {
  const email = uniqueEmail('connexion')
  await createAccount(request, { fullName: 'Awa Mbuyi', email, password: 'motdepasse123' })

  await page.goto('/connexion')
  await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible()
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe', { exact: true }).fill('pas-le-bon')
  await page.getByRole('button', { name: 'Me connecter' }).click()

  await expect(page.getByRole('alert')).toHaveText('Email ou mot de passe incorrect.')
  await expect(page).toHaveURL(/\/connexion$/)
})

test('mot de passe oublié : code par email, nouveau mot de passe, connexion', async ({
  page,
  request,
}) => {
  const email = uniqueEmail('oubli')
  await createAccount(request, { fullName: 'Joël Ilunga', email, password: 'ancienmdp123' })
  await clearMailbox(request)

  await page.goto('/connexion')
  await page.getByRole('link', { name: 'Mot de passe oublié ?' }).click()
  // La page est chargée à la demande : attendre qu'elle soit là avant de remplir.
  await expect(page.getByRole('heading', { name: 'Mot de passe oublié' })).toBeVisible()
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Recevoir le code' }).click()

  const code = await readCode(request, email)
  await page.getByLabel('Chiffre 1 sur 6').click()
  await page.keyboard.insertText(code)
  await page.getByLabel('Nouveau mot de passe').fill('nouveaumdp123')
  await page.getByRole('button', { name: 'Changer le mot de passe' }).click()

  await expect(page).toHaveURL(/\/connexion$/)
  await expect(page.getByRole('status')).toContainText('Mot de passe changé')
  await page.getByLabel('Mot de passe', { exact: true }).fill('nouveaumdp123')
  await page.getByRole('button', { name: 'Me connecter' }).click()

  // Onboarding pas fait (compte créé par l'API) : la garde l'impose.
  await expect(page).toHaveURL(/\/bienvenue$/)
})
