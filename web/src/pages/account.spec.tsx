import { describe, expect, test, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routes } from '../router.tsx'
import { makeUser, renderRoutes } from '../test/render.tsx'
import { apiErrors, fakeApi } from '../test/fake_api.ts'

/** Adresse affichée par le routeur (chemin + paramètres). */
function currentUrl(router: { state: { location: { pathname: string; search: string } } }) {
  return router.state.location.pathname + router.state.location.search
}

async function fillLogin(email: string, password: string) {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText('Email'), email)
  await user.type(screen.getByLabelText('Mot de passe'), password)
  return user
}

describe('gardes', () => {
  test('visiteur sur /apprendre : vers la connexion, avec la page demandée en suite', async () => {
    fakeApi({})
    const { router } = renderRoutes(routes, '/apprendre')
    expect(await screen.findByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
    expect(currentUrl(router)).toBe('/connexion?suite=%2Fapprendre')
  })

  test('élève connecté sur /connexion : vers son cours', async () => {
    fakeApi({})
    const { router } = renderRoutes(routes, '/connexion', { user: makeUser() })
    expect(
      await screen.findByRole('heading', { name: 'Bonjour Mado Kabeya !' })
    ).toBeInTheDocument()
    expect(currentUrl(router)).toBe('/apprendre')
  })

  test('onboarding pas fini : /apprendre renvoie vers /bienvenue', async () => {
    fakeApi({
      'GET /onboarding': { status: 200, body: { data: { choices: CHOICES } } },
    })
    const { router } = renderRoutes(routes, '/apprendre', {
      user: makeUser({ onboardingCompletedAt: null }),
    })
    expect(
      await screen.findByRole('heading', { name: 'Bienvenue sur Yekola !' })
    ).toBeInTheDocument()
    expect(currentUrl(router)).toBe('/bienvenue')
  })

  test("déconnexion : retour à l'accueil (pas à la connexion)", async () => {
    const api = fakeApi({
      'POST /auth/logout': { status: 204 },
      'GET /courses': { status: 200, body: { data: [] } },
    })
    const { router } = renderRoutes(routes, '/reglages', { user: makeUser() })
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Déconnexion' }))
    await waitFor(() => expect(currentUrl(router)).toBe('/'))
    expect(api.callsTo('POST /auth/logout')).toHaveLength(1)
    expect(await screen.findByRole('button', { name: 'Continuer' })).toBeInTheDocument()
  })
})

describe('connexion', () => {
  test("mauvais mot de passe : message clair de l'API, on reste sur la page", async () => {
    fakeApi({
      'POST /auth/login': {
        status: 400,
        body: apiErrors({
          code: 'E_INVALID_CREDENTIALS',
          message: 'Email ou mot de passe incorrect.',
        }),
      },
    })
    const { router } = renderRoutes(routes, '/connexion')
    const user = await fillLogin('mado@yekola.dev', 'mauvais')
    await user.click(screen.getByRole('button', { name: 'Me connecter' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Email ou mot de passe incorrect.')
    expect(currentUrl(router)).toBe('/connexion')
    expect(screen.getByRole('button', { name: 'Me connecter' })).toBeEnabled()
  })

  test('« Rester connecté » décoché par défaut, envoyé tel quel', async () => {
    const api = fakeApi({ 'POST /auth/login': { status: 200, body: { data: makeUser() } } })
    renderRoutes(routes, '/connexion')
    const user = await fillLogin('mado@yekola.dev', 'motdepasse')
    const remember = screen.getByRole('checkbox', { name: 'Rester connecté' })
    expect(remember).not.toBeChecked()

    await user.click(screen.getByRole('button', { name: 'Me connecter' }))
    await waitFor(() => expect(api.callsTo('POST /auth/login')).toHaveLength(1))
    expect(api.callsTo('POST /auth/login')[0]?.body).toEqual({
      email: 'mado@yekola.dev',
      password: 'motdepasse',
      rememberMe: false,
      timezone: 'Africa/Kinshasa',
    })
  })

  test("« Rester connecté » coché : envoyé à l'API et au départ vers Google", async () => {
    const api = fakeApi({ 'POST /auth/login': { status: 200, body: { data: makeUser() } } })
    renderRoutes(routes, '/connexion')
    const user = await fillLogin('mado@yekola.dev', 'motdepasse')
    const google = screen.getByRole('link', { name: 'Continuer avec Google' })
    expect(google).toHaveAttribute('href', '/api/auth/google/redirect?lang=fr&tz=Africa%2FKinshasa')

    await user.click(screen.getByRole('checkbox', { name: 'Rester connecté' }))
    expect(google).toHaveAttribute(
      'href',
      '/api/auth/google/redirect?lang=fr&remember=1&tz=Africa%2FKinshasa'
    )

    await user.click(screen.getByRole('button', { name: 'Me connecter' }))
    await waitFor(() => expect(api.callsTo('POST /auth/login')).toHaveLength(1))
    expect(api.callsTo('POST /auth/login')[0]?.body).toMatchObject({ rememberMe: true })
  })

  test('succès : retour à la page demandée (?suite=)', async () => {
    fakeApi({ 'POST /auth/login': { status: 200, body: { data: makeUser() } } })
    const { router } = renderRoutes(routes, '/connexion?suite=%2Fverifier-email')
    const user = await fillLogin('mado@yekola.dev', 'motdepasse')
    await user.click(screen.getByRole('button', { name: 'Me connecter' }))
    // Email déjà vérifié : la page de vérification renvoie vers le cours.
    await waitFor(() => expect(currentUrl(router)).toBe('/apprendre'))
  })

  test("succès, compte en anglais : l'interface passe en anglais", async () => {
    fakeApi({ 'POST /auth/login': { status: 200, body: { data: makeUser({ locale: 'en' }) } } })
    renderRoutes(routes, '/connexion')
    const user = await fillLogin('mado@yekola.dev', 'motdepasse')
    await user.click(screen.getByRole('button', { name: 'Me connecter' }))
    expect(await screen.findByRole('heading', { name: 'Hello Mado Kabeya!' })).toBeInTheDocument()
  })

  test('erreur de champ (422) : sous le bon champ', async () => {
    fakeApi({
      'POST /auth/login': {
        status: 422,
        body: apiErrors({ field: 'email', rule: 'email', message: 'Email invalide' }),
      },
    })
    renderRoutes(routes, '/connexion')
    const user = await fillLogin('mado', 'x')
    await user.click(screen.getByRole('button', { name: 'Me connecter' }))
    const email = screen.getByLabelText('Email')
    await waitFor(() => expect(email).toHaveAttribute('aria-invalid', 'true'))
    expect(email).toHaveAccessibleDescription('Email invalide')
  })

  test("trop de tentatives (429) : le message de l'API avec le délai", async () => {
    fakeApi({
      'POST /auth/login': {
        status: 429,
        body: apiErrors({
          code: 'E_TOO_MANY_REQUESTS',
          message: 'Trop de tentatives. Réessaie dans 60 secondes.',
          retryAfter: 60,
        }),
      },
    })
    renderRoutes(routes, '/connexion')
    const user = await fillLogin('mado@yekola.dev', 'x')
    await user.click(screen.getByRole('button', { name: 'Me connecter' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Réessaie dans 60 secondes')
  })

  test('réseau coupé : « Vérifie ta connexion »', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      })
    )
    renderRoutes(routes, '/connexion')
    const user = await fillLogin('mado@yekola.dev', 'x')
    await user.click(screen.getByRole('button', { name: 'Me connecter' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Vérifie ta connexion internet')
  })
})

describe('inscription', () => {
  async function fillSignup() {
    const user = userEvent.setup()
    await user.type(await screen.findByLabelText('Ton nom'), 'Mado Kabeya')
    await user.type(screen.getByLabelText('Email'), 'mado@yekola.dev')
    await user.type(screen.getByLabelText('Mot de passe'), 'motdepasse')
    return user
  }

  test("envoie le mot de passe deux fois, la langue choisie, puis va à l'onboarding", async () => {
    const api = fakeApi({
      'POST /auth/signup': {
        status: 201,
        body: { data: makeUser({ onboardingCompletedAt: null, emailVerified: false }) },
      },
      'GET /onboarding': { status: 200, body: { data: { choices: CHOICES } } },
    })
    const { router } = renderRoutes(routes, '/inscription')
    const user = await fillSignup()
    expect(screen.getByRole('checkbox', { name: 'Rester connecté' })).not.toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Créer mon compte' }))

    await waitFor(() => expect(currentUrl(router)).toBe('/bienvenue'))
    expect(api.callsTo('POST /auth/signup')[0]?.body).toEqual({
      fullName: 'Mado Kabeya',
      email: 'mado@yekola.dev',
      password: 'motdepasse',
      passwordConfirmation: 'motdepasse',
      rememberMe: false,
      locale: 'fr',
      timezone: 'Africa/Kinshasa',
    })
  })

  test('email déjà pris : message sous le champ email', async () => {
    fakeApi({
      'POST /auth/signup': {
        status: 422,
        body: apiErrors({
          field: 'email',
          rule: 'database.unique',
          message: 'Cet email est déjà utilisé.',
        }),
      },
    })
    renderRoutes(routes, '/inscription')
    const user = await fillSignup()
    await user.click(screen.getByRole('button', { name: 'Créer mon compte' }))
    await waitFor(() =>
      expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(
        'Cet email est déjà utilisé.'
      )
    )
  })

  test("l'œil affiche puis masque le mot de passe", async () => {
    fakeApi({})
    renderRoutes(routes, '/inscription')
    const user = userEvent.setup()
    const password = await screen.findByLabelText('Mot de passe')
    expect(password).toHaveAttribute('type', 'password')
    await user.click(screen.getByRole('button', { name: 'Afficher le mot de passe' }))
    expect(password).toHaveAttribute('type', 'text')
    await user.click(screen.getByRole('button', { name: 'Masquer le mot de passe' }))
    expect(password).toHaveAttribute('type', 'password')
  })
})

describe('mot de passe oublié', () => {
  test('email, puis code + nouveau mot de passe, puis connexion avec un message', async () => {
    const api = fakeApi({
      'POST /auth/password/forgot': { status: 202, body: { message: 'ok' } },
      'POST /auth/password/reset': { status: 200, body: { message: 'ok' } },
    })
    const { router } = renderRoutes(routes, '/mot-de-passe-oublie')
    const user = userEvent.setup()
    await user.type(await screen.findByLabelText('Email'), 'mado@yekola.dev')
    await user.click(screen.getByRole('button', { name: 'Recevoir le code' }))

    expect(await screen.findByText(/un code vient de lui être envoyé/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Renvoyer le code dans 60 s/ })).toBeDisabled()

    await user.click(screen.getByLabelText('Chiffre 1 sur 6'))
    await user.paste('123456')
    await user.type(screen.getByLabelText('Nouveau mot de passe'), 'nouveaumdp')
    await user.click(screen.getByRole('button', { name: 'Changer le mot de passe' }))

    await waitFor(() => expect(currentUrl(router)).toBe('/connexion'))
    expect(api.callsTo('POST /auth/password/reset')[0]?.body).toEqual({
      email: 'mado@yekola.dev',
      code: '123456',
      password: 'nouveaumdp',
      passwordConfirmation: 'nouveaumdp',
    })
    expect(await screen.findByRole('status')).toHaveTextContent('Mot de passe changé')
    expect(screen.getByLabelText('Email')).toHaveValue('mado@yekola.dev')
  })

  test('code invalide : message sous les cases', async () => {
    fakeApi({
      'POST /auth/password/forgot': { status: 202, body: { message: 'ok' } },
      'POST /auth/password/reset': {
        status: 422,
        body: apiErrors({ code: 'E_INVALID_CODE', message: 'Code invalide ou expiré.' }),
      },
    })
    renderRoutes(routes, '/mot-de-passe-oublie')
    const user = userEvent.setup()
    await user.type(await screen.findByLabelText('Email'), 'mado@yekola.dev')
    await user.click(screen.getByRole('button', { name: 'Recevoir le code' }))
    await user.click(await screen.findByLabelText('Chiffre 1 sur 6'))
    await user.paste('000000')
    await user.type(screen.getByLabelText('Nouveau mot de passe'), 'nouveaumdp')
    await user.click(screen.getByRole('button', { name: 'Changer le mot de passe' }))

    expect(await screen.findByText('Code invalide ou expiré.')).toBeInTheDocument()
    expect(screen.getByLabelText('Chiffre 1 sur 6')).toHaveAttribute('aria-invalid', 'true')
  })
})

describe("vérification de l'email", () => {
  const unverified = makeUser({ emailVerified: false })

  test('bandeau sur le cours, sans blocage', async () => {
    fakeApi({})
    renderRoutes(routes, '/apprendre', { user: unverified })
    expect(
      await screen.findByText('Vérifie ton email pour pouvoir faire les exercices.')
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Vérifier' })).toHaveAttribute(
      'href',
      '/verifier-email'
    )
  })

  test("pas de bandeau quand l'email est vérifié", async () => {
    fakeApi({})
    renderRoutes(routes, '/apprendre', { user: makeUser() })
    await screen.findByRole('heading', { name: 'Bonjour Mado Kabeya !' })
    expect(screen.queryByText(/Vérifie ton email/)).toBeNull()
  })

  test("coller le code l'envoie tout de suite, puis retour au cours", async () => {
    const api = fakeApi({
      'POST /account/email/verify': { status: 200, body: { data: makeUser() } },
    })
    const { router } = renderRoutes(routes, '/verifier-email', { user: unverified })
    const user = userEvent.setup()
    expect(
      await screen.findByText(/On a envoyé un code à 6 chiffres à mado@yekola.dev/)
    ).toBeInTheDocument()
    await user.click(screen.getByLabelText('Chiffre 1 sur 6'))
    await user.paste('654321')

    await waitFor(() => expect(currentUrl(router)).toBe('/apprendre'))
    expect(api.callsTo('POST /account/email/verify')[0]?.body).toEqual({ code: '654321' })
  })

  test('« Mauvais email ? Le changer » : nouvel email + mot de passe', async () => {
    const api = fakeApi({
      'PUT /account/email': {
        status: 200,
        body: { data: makeUser({ email: 'bon@yekola.dev', emailVerified: false }) },
      },
    })
    renderRoutes(routes, '/verifier-email', { user: unverified })
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Mauvais email ? Le changer' }))
    await user.type(screen.getByLabelText('Nouvel email'), 'bon@yekola.dev')
    await user.type(screen.getByLabelText('Ton mot de passe actuel'), 'motdepasse')
    await user.click(screen.getByRole('button', { name: "Changer l'email" }))

    expect(
      await screen.findByText(/Un nouveau code est parti vers bon@yekola.dev/)
    ).toBeInTheDocument()
    expect(
      screen.getByText(/On a envoyé un code à 6 chiffres à bon@yekola.dev/)
    ).toBeInTheDocument()
    expect(api.callsTo('PUT /account/email')[0]?.body).toEqual({
      email: 'bon@yekola.dev',
      password: 'motdepasse',
    })
  })

  test('renvoyer le code : puis attente avant de pouvoir recommencer', async () => {
    const api = fakeApi({
      'POST /account/email/verification': { status: 200, body: { message: 'ok' } },
    })
    renderRoutes(routes, '/verifier-email', { user: unverified })
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Renvoyer le code' }))
    expect(await screen.findByText('Nouveau code envoyé.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Renvoyer le code dans/ })).toBeDisabled()
    expect(api.callsTo('POST /account/email/verification')).toHaveLength(1)
  })
})

const CHOICES = {
  goal: ['trouver_emploi', 'curiosite'],
  experience: ['jamais', 'bases'],
  dailyMinutes: [5, 15],
  source: ['whatsapp', 'autre'],
}

describe('onboarding', () => {
  test('réponses et questions passées : une seule requête, puis le cours', async () => {
    let done = false
    const api = fakeApi({
      'GET /onboarding': { status: 200, body: { data: { choices: CHOICES } } },
      'PUT /onboarding': () => {
        done = true
        return { status: 200, body: { data: { answers: {} } } }
      },
      'GET /auth/me': () => {
        let completed: string | null = null
        if (done) {
          completed = '2026-12-09T10:00:00.000Z'
        }
        return { status: 200, body: { data: makeUser({ onboardingCompletedAt: completed }) } }
      },
    })
    const { router } = renderRoutes(routes, '/bienvenue', {
      user: makeUser({ onboardingCompletedAt: null }),
    })
    const user = userEvent.setup()

    expect(await screen.findByText('Question 1 sur 4')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continuer' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Trouver un emploi' }))
    await user.click(screen.getByRole('button', { name: 'Continuer' }))

    expect(await screen.findByText('Question 2 sur 4')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Passer' }))

    expect(await screen.findByText('Question 3 sur 4')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '15 min par jour' }))
    await user.click(screen.getByRole('button', { name: 'Continuer' }))

    expect(await screen.findByText('Question 4 sur 4')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Passer' }))

    await waitFor(() => expect(currentUrl(router)).toBe('/apprendre'))
    expect(api.callsTo('PUT /onboarding')).toHaveLength(1)
    expect(api.callsTo('PUT /onboarding')[0]?.body).toEqual({
      goal: 'trouver_emploi',
      dailyMinutes: 15,
    })
  })

  test("choisir puis « Passer » : la réponse n'est pas envoyée", async () => {
    const api = fakeApi({
      'GET /onboarding': { status: 200, body: { data: { choices: CHOICES } } },
      'PUT /onboarding': { status: 200, body: { data: { answers: {} } } },
      'GET /auth/me': { status: 200, body: { data: makeUser() } },
    })
    renderRoutes(routes, '/bienvenue', { user: makeUser({ onboardingCompletedAt: null }) })
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Trouver un emploi' }))
    for (let question = 1; question <= 4; question++) {
      await screen.findByText(`Question ${question} sur 4`)
      await user.click(screen.getByRole('button', { name: 'Passer' }))
    }
    await waitFor(() => expect(api.callsTo('PUT /onboarding')).toHaveLength(1))
    expect(api.callsTo('PUT /onboarding')[0]?.body).toEqual({})
  })

  test('retour à la question précédente : la réponse est gardée', async () => {
    fakeApi({ 'GET /onboarding': { status: 200, body: { data: { choices: CHOICES } } } })
    renderRoutes(routes, '/bienvenue', { user: makeUser({ onboardingCompletedAt: null }) })
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Par curiosité' }))
    await user.click(screen.getByRole('button', { name: 'Continuer' }))
    await user.click(await screen.findByRole('button', { name: 'Retour' }))
    expect(await screen.findByRole('button', { name: 'Par curiosité' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })

  test('onboarding déjà fait : /bienvenue renvoie vers le cours', async () => {
    fakeApi({})
    const { router } = renderRoutes(routes, '/bienvenue', { user: makeUser() })
    await waitFor(() => expect(currentUrl(router)).toBe('/apprendre'))
  })
})

describe('retour de Google', () => {
  test('erreur connue : son message, et retour à la connexion', async () => {
    fakeApi({})
    renderRoutes(routes, '/google?intent=login&status=error&code=E_GOOGLE_CANCELLED')
    expect(await screen.findByRole('alert')).toHaveTextContent('Connexion avec Google annulée.')
    expect(screen.getByRole('link', { name: 'Retour à la connexion' })).toHaveAttribute(
      'href',
      '/connexion'
    )
  })

  test('code inconnu : message général (pas de clé brute affichée)', async () => {
    fakeApi({})
    renderRoutes(routes, '/google?intent=login&status=error&code=E_BIZARRE')
    expect(await screen.findByRole('alert')).toHaveTextContent("Quelque chose s'est mal passé")
  })

  test('succès : relit la session, puis onboarding pour un nouveau compte', async () => {
    const api = fakeApi({
      'GET /auth/me': { status: 200, body: { data: makeUser({ onboardingCompletedAt: null }) } },
      'GET /onboarding': { status: 200, body: { data: { choices: CHOICES } } },
    })
    const { router } = renderRoutes(routes, '/google?intent=login&status=ok')
    await waitFor(() => expect(currentUrl(router)).toBe('/bienvenue'))
    expect(api.callsTo('GET /auth/me').length).toBeGreaterThan(0)
  })
})

describe('langue', () => {
  test('élève connecté : la langue choisie est enregistrée sur son compte', async () => {
    const api = fakeApi({
      'PUT /account/locale': { status: 200, body: { data: makeUser({ locale: 'en' }) } },
    })
    renderRoutes(routes, '/verifier-email', { user: makeUser({ emailVerified: false }) })
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'English' }))
    expect(await screen.findByRole('heading', { name: 'Verify your email' })).toBeInTheDocument()
    await waitFor(() => expect(api.callsTo('PUT /account/locale')).toHaveLength(1))
    expect(api.callsTo('PUT /account/locale')[0]?.body).toEqual({ locale: 'en' })
  })

  test("visiteur : la langue change sans appel à l'API", async () => {
    const api = fakeApi({})
    renderRoutes(routes, '/')
    const user = userEvent.setup()
    // Le choix de langue du haut (le bas de page a aussi le sien)
    const switcher = await screen.findByRole('group', { name: 'Langue' })
    await user.click(within(switcher).getByRole('button', { name: 'English' }))
    expect(await screen.findByRole('button', { name: 'Continue' })).toBeInTheDocument()
    expect(api.calls).toHaveLength(0)
  })
})

describe('démarrage', () => {
  test("session lue sur l'API : un élève connecté arrive sur son cours", async () => {
    fakeApi({ 'GET /auth/me': { status: 200, body: { data: makeUser() } } })
    const { router } = renderRoutes(routes, '/', { fetchSession: true })
    expect(
      await screen.findByRole('heading', { name: 'Bonjour Mado Kabeya !' })
    ).toBeInTheDocument()
    expect(currentUrl(router)).toBe('/apprendre')
  })

  test('API injoignable : « Pas de connexion », puis Réessayer relit la session', async () => {
    let up = false
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        if (!up) {
          throw new TypeError('Failed to fetch')
        }
        return Response.json(
          { errors: [{ code: 'E_UNAUTHORIZED_ACCESS', message: 'Connecte-toi pour continuer.' }] },
          { status: 401 }
        )
      })
    )
    renderRoutes(routes, '/', { fetchSession: true })
    expect(await screen.findByRole('alert')).toHaveTextContent('Pas de connexion')

    up = true
    await userEvent.setup().click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('button', { name: 'Continuer' })).toBeInTheDocument()
  })
})
