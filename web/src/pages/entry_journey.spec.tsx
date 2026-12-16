import { describe, expect, test, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routes } from '../router.tsx'
import { makeGuest, makeUser, renderRoutes, renderWithProviders } from '../test/render.tsx'
import { apiErrors, fakeApi } from '../test/fake_api.ts'
import { makePlan, makeSummary } from '../test/courses.ts'
import { needsAccount, levelNodes } from '../lib/course_path.ts'
import { guestPrompt } from '../lib/guest_prompt.ts'
import { redirectFor } from '../lib/redirects.ts'
import { WIDE_QUERY } from '../lib/use_media.ts'
import { setMedia } from '../test/media.ts'
import { EmailBanner } from '../components/email_banner.tsx'
import { MemoryRouter } from 'react-router'

/** Adresse affichée par le routeur de test. */
function currentUrl(router: { state: { location: { pathname: string; search: string } } }) {
  return router.state.location.pathname + router.state.location.search
}

describe('parcours d’entrée : accueil', () => {
  test('« Continuer » crée un invité, puis ouvre l’onboarding', async () => {
    const guest = makeGuest({ onboardingCompletedAt: null })
    const api = fakeApi({
      'POST /guests': { status: 201, body: { data: guest } },
      'GET /onboarding': { status: 200, body: { data: {} } },
    })
    const { router } = renderRoutes(routes, '/', { user: null })
    // Pas de phrase sous le bouton (retirée à la demande)
    expect(screen.queryByText(/leçons d'essai/)).toBeNull()
    expect(screen.getByRole('link', { name: 'Créer un compte' })).toHaveAttribute(
      'href',
      '/inscription'
    )
    expect(screen.getByRole('link', { name: "J'ai déjà un compte" })).toHaveAttribute(
      'href',
      '/connexion'
    )

    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Continuer' }))
    await waitFor(() => expect(currentUrl(router)).toBe('/bienvenue'))
    const calls = api.callsTo('POST /guests')
    expect(calls).toHaveLength(1)
    expect(calls[0]?.body).toEqual({ locale: 'fr', timezone: 'Africa/Kinshasa' })
    expect(calls[0]?.headers['X-CSRF-TOKEN']).toBe('jeton')
  })

  test('langue choisie sur l’accueil : l’invité est créé dans cette langue', async () => {
    const api = fakeApi({
      'POST /guests': {
        status: 201,
        body: { data: makeGuest({ locale: 'en', onboardingCompletedAt: null }) },
      },
    })
    renderRoutes(routes, '/', { user: null })
    const user = userEvent.setup()
    // Le choix de langue du haut (le bas de page a aussi le sien)
    await user.click(
      within(screen.getByRole('group', { name: 'Langue' })).getByRole('button', { name: 'English' })
    )
    await user.click(await screen.findByRole('button', { name: 'Continue' }))
    await waitFor(() => expect(api.callsTo('POST /guests')).toHaveLength(1))
    expect(api.callsTo('POST /guests')[0]?.body).toEqual({
      locale: 'en',
      timezone: 'Africa/Kinshasa',
    })
  })

  test('trop d’invités depuis ce réseau : message de l’API, on reste sur l’accueil', async () => {
    fakeApi({
      'POST /guests': {
        status: 429,
        body: apiErrors({ code: 'E_TOO_MANY_REQUESTS', message: 'Trop de tentatives.' }),
      },
    })
    const { router } = renderRoutes(routes, '/', { user: null })
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Continuer' }))
    expect(await screen.findByText('Trop de tentatives.')).toBeInTheDocument()
    expect(currentUrl(router)).toBe('/')
  })

  test('déjà connecté dans un autre onglet (409) : la session est relue', async () => {
    const api = fakeApi({
      'POST /guests': {
        status: 409,
        body: apiErrors({ code: 'E_ALREADY_LOGGED_IN', message: 'Déjà connecté.' }),
      },
      'GET /auth/me': { status: 200, body: { data: makeUser() } },
      'GET /courses': { status: 200, body: { data: [] } },
    })
    const { router } = renderRoutes(routes, '/', { user: null })
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Continuer' }))
    await waitFor(() => expect(currentUrl(router)).toBe('/apprendre'))
    expect(api.callsTo('GET /auth/me')).toHaveLength(1)
    expect(screen.queryByText('Déjà connecté.')).toBeNull()
  })
})

describe('parcours d’entrée : gardes', () => {
  test('un invité peut ouvrir l’inscription et la connexion (sa progression suit)', () => {
    const guest = makeGuest()
    const here = (pathname: string) => ({ pathname, search: '' })
    expect(redirectFor('guest', guest, here('/inscription'))).toBeNull()
    expect(redirectFor('guest', guest, here('/connexion'))).toBeNull()
    // L'accueil le renvoie à son cours, comme un élève
    expect(redirectFor('guest', guest, here('/'))).toBe('/apprendre')
    expect(redirectFor('guest', makeGuest({ onboardingCompletedAt: null }), here('/'))).toBe(
      '/bienvenue'
    )
    // Un vrai compte ne revoit pas l'inscription
    expect(redirectFor('guest', makeUser(), here('/inscription'))).toBe('/apprendre')
  })

  test('inscription et connexion d’un invité : texte rassurant', async () => {
    fakeApi({})
    const signup = renderRoutes(routes, '/inscription', { user: makeGuest() })
    expect(
      await screen.findByText(
        'Tes leçons d’essai et tes résultats seront gardés dans ton nouveau profil.'
      )
    ).toBeInTheDocument()
    signup.unmount()
    renderRoutes(routes, '/connexion', { user: makeGuest() })
    expect(
      await screen.findByText(
        'Tes leçons d’essai faites sur cet appareil seront ajoutées à ton compte.'
      )
    ).toBeInTheDocument()
  })

  test('visiteur sans session : pas de texte d’invité', async () => {
    fakeApi({})
    const signup = renderRoutes(routes, '/inscription', { user: null })
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByText(/leçons d’essai/)).toBeNull()
    signup.unmount()
    renderRoutes(routes, '/connexion', { user: null })
    await screen.findByRole('button', { name: 'Me connecter' })
    expect(screen.queryByText(/leçons d’essai/)).toBeNull()
  })

  test('vérification de l’email : un invité (sans email) est renvoyé à son cours', async () => {
    fakeApi({ 'GET /courses': { status: 200, body: { data: [] } } })
    const { router } = renderRoutes(routes, '/verifier-email', { user: makeGuest() })
    await waitFor(() => expect(currentUrl(router)).toBe('/apprendre'))
  })
})

describe('parcours d’entrée : Mon cours, profil', () => {
  test('Mon cours d’un invité : « Bonjour ! », carte invité, pas de bandeau email', async () => {
    fakeApi({ 'GET /courses': { status: 200, body: { data: [makeSummary()] } } })
    renderRoutes(routes, '/apprendre', { user: makeGuest() })
    expect(await screen.findByRole('heading', { name: 'Bonjour !' })).toBeInTheDocument()
    const card = screen.getByRole('heading', {
      name: "Ta progression n'est gardée que sur cet appareil",
    }).parentElement
    expect(card).not.toBeNull()
    const links = within(card as HTMLElement).getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual(['Créer un profil', 'Se connecter'])
    expect(links[0]).toHaveAttribute(
      'href',
      `/inscription?suite=${encodeURIComponent('/apprendre')}`
    )
    expect(screen.queryByText(/Vérifie ton email/)).toBeNull()
  })

  test('grand écran : la carte invité est dans le panneau de droite', async () => {
    setMedia(WIDE_QUERY, true)
    fakeApi({ 'GET /courses': { status: 200, body: { data: [makeSummary()] } } })
    renderRoutes(routes, '/apprendre', { user: makeGuest() })
    await screen.findByRole('heading', { name: 'Bonjour !' })
    const panel = screen.getByRole('complementary')
    expect(
      within(panel).getByRole('heading', {
        name: "Ta progression n'est gardée que sur cet appareil",
      })
    ).toBeInTheDocument()
    expect(within(panel).queryByText(/Vérifie ton email/)).toBeNull()
  })

  test('bandeau « Vérifie ton email » : jamais pour un invité (il n’a pas d’email)', () => {
    const guest = renderWithProviders(
      <MemoryRouter>
        <EmailBanner />
      </MemoryRouter>,
      { user: makeGuest() }
    )
    expect(screen.queryByRole('status')).toBeNull()
    guest.unmount()
    renderWithProviders(
      <MemoryRouter>
        <EmailBanner />
      </MemoryRouter>,
      { user: makeUser({ emailVerified: false }) }
    )
    expect(screen.getByRole('status')).toHaveTextContent('Vérifie ton email')
  })

  test('profil d’un invité : carte invité, ses cours, pas de déconnexion ni d’email', async () => {
    fakeApi({ 'GET /courses': { status: 200, body: { data: [] } } })
    renderRoutes(routes, '/profil', { user: makeGuest() })
    expect(
      await screen.findByRole('heading', {
        name: "Ta progression n'est gardée que sur cet appareil",
      })
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Mes cours' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Déconnexion' })).toBeNull()
  })
})

describe('parcours d’entrée : cadenas « compte » sur le chemin', () => {
  function nodesOf(guestLessonsLeft: number | null, isGuest = true) {
    const plan = makePlan()
    const level = plan.levels[0]
    if (!level) {
      throw new Error('niveau absent')
    }
    const user = { isGuest, guestLessonsLeft }
    const result: Record<string, boolean> = {}
    for (const node of levelNodes(level, plan.progress.next)) {
      result[node.key] = needsAccount(node, user)
    }
    return result
  }

  test('règle : l’exercice toujours, les leçons pas ouvertes quand les 2 essais sont pris', () => {
    // Encore une leçon d'essai : seul l'exercice demande un compte
    expect(nodesOf(1)).toEqual({
      'lesson-1': false,
      'lesson-2': false,
      'lesson-3': false,
      'lesson-4': false,
      'exercise-7': true,
    })
    // Plus d'essai : la prochaine leçon aussi (la 4 est déjà verrouillée)
    expect(nodesOf(0)).toEqual({
      'lesson-1': false,
      'lesson-2': false,
      'lesson-3': true,
      'lesson-4': false,
      'exercise-7': true,
    })
    // Vrai compte, ou visiteur : jamais
    expect(Object.values(nodesOf(null, false))).not.toContain(true)
    const plan = makePlan()
    const first = levelNodes(plan.levels[0]!, plan.progress.next)[2]!
    expect(needsAccount(first, null)).toBe(false)
  })

  test('leçon déjà ouverte : reste pour réviser, même sans essai restant', () => {
    const plan = makePlan()
    const lesson = plan.levels[0]?.lessons[2]
    if (lesson) {
      lesson.started = true
    }
    const node = levelNodes(plan.levels[0]!, plan.progress.next)[2]!
    expect(needsAccount(node, { isGuest: true, guestLessonsLeft: 0 })).toBe(false)
  })

  test('à l’écran : nœud gris avec cadenas, carte « crée ton profil »', async () => {
    Element.prototype.scrollIntoView = vi.fn()
    fakeApi({ 'GET /courses/html': { status: 200, body: { data: makePlan() } } })
    renderRoutes(routes, '/cours/html', { user: makeGuest({ guestLessonsLeft: 0 }) })
    const node = await screen.findByRole('button', {
      name: /Les titres, prochaine leçon, profil nécessaire/,
    })
    expect(node).toHaveClass('path-node-locked')
    expect(node).not.toHaveClass('path-node-next')
    // Pas de bulle « Commencer » sur une leçon qu'il ne peut pas ouvrir
    expect(node.closest('li')).not.toHaveTextContent('Commencer')

    const user = userEvent.setup()
    await user.click(node)
    expect(
      screen.getByText("Tu as fait tes 2 leçons d'essai : crée ton profil pour continuer.")
    ).toBeInTheDocument()
    const card = document.getElementById('card-lesson-3')
    expect(card).not.toBeNull()
    expect(
      within(card as HTMLElement).getByRole('link', { name: 'Créer un profil' })
    ).toHaveAttribute('href', '/inscription')
    expect(within(card as HTMLElement).queryByRole('link', { name: 'Commencer' })).toBeNull()

    await user.click(screen.getByRole('button', { name: /Ma page de présentation/ }))
    expect(screen.getByText('Le test de fin de niveau demande un profil.')).toBeInTheDocument()
  })

  test('invité avec une leçon d’essai restante : la prochaine leçon s’ouvre normalement', async () => {
    Element.prototype.scrollIntoView = vi.fn()
    fakeApi({ 'GET /courses/html': { status: 200, body: { data: makePlan() } } })
    renderRoutes(routes, '/cours/html', { user: makeGuest({ guestLessonsLeft: 1 }) })
    const node = await screen.findByRole('button', { name: /Les titres, prochaine leçon$/ })
    expect(node).toHaveClass('path-node-next')
    const user = userEvent.setup()
    await user.click(node)
    expect(screen.getByRole('link', { name: 'Commencer' })).toHaveAttribute('href', '/lecons/3')
  })
})

describe('parcours d’entrée : invite de fin de leçon', () => {
  test('seulement pour un invité, seulement si la leçon est réussie', () => {
    expect(guestPrompt(makeGuest({ guestLessonsLeft: 1 }), true)).toBe('suggest')
    expect(guestPrompt(makeGuest({ guestLessonsLeft: 0 }), true)).toBe('required')
    expect(guestPrompt(makeGuest({ guestLessonsLeft: 1 }), false)).toBeNull()
    expect(guestPrompt(makeGuest({ guestLessonsLeft: 0 }), false)).toBeNull()
    expect(guestPrompt(makeUser(), true)).toBeNull()
    expect(guestPrompt(null, true)).toBeNull()
  })
})
