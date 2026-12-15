import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routes } from '../router.tsx'
import { makeGuest, makeUser, renderRoutes, renderWithProviders } from '../test/render.tsx'
import { fakeApi } from '../test/fake_api.ts'
import { makePlan, makeSummary } from '../test/courses.ts'
import { markOffline, markUpdateReady } from '../lib/app_status.ts'
import { INSTALL_CARD_KEY, listenForInstall, resetInstall } from '../lib/install.ts'
import { markLessonDone } from '../lib/just_done.ts'
import { useAuth } from '../lib/auth_context.tsx'
import { EndScreen } from '../components/lesson/end_screen.tsx'
import { MemoryRouter } from 'react-router'
import type { QuizResult, User } from '../lib/types.ts'

// Comme main.tsx : l'évènement d'installation est écouté dès le départ
listenForInstall()

const cachesDelete = vi.fn(async () => true)

beforeEach(() => {
  // jsdom ne fait pas défiler : le chemin du cours appelle scrollIntoView
  Element.prototype.scrollIntoView = vi.fn()
  resetInstall()
  cachesDelete.mockClear()
  vi.stubGlobal('caches', { delete: cachesDelete })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

/** Le navigateur annonce qu'il sait installer l'app (Android, Chrome). */
function announceInstall(outcome: 'accepted' | 'dismissed' = 'accepted') {
  const prompt = vi.fn(async () => {})
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt,
    userChoice: Promise.resolve({ outcome }),
  })
  act(() => {
    window.dispatchEvent(event)
  })
  return { prompt, event }
}

function asIphone() {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15'
  )
}

/** Catalogue affiché, sa réponse arrivée (plus rien en route vers l'API). */
async function openCatalogue() {
  fakeApi({ 'GET /courses': { status: 200, body: { data: [makeSummary()] } } })
  renderRoutes(routes, '/cours', { user: makeUser() })
  await screen.findByRole('heading', { name: 'HTML' })
}

describe('nouvelle version / front trop ancien', () => {
  test('l’API refuse ce front (426) : « Nouvelle version disponible », pas d’erreur obscure', async () => {
    fakeApi({
      'GET /courses': {
        status: 426,
        body: { errors: [{ code: 'E_CLIENT_OUTDATED', message: 'Trop ancien' }] },
      },
    })
    renderRoutes(routes, '/cours', { user: makeUser() })
    expect(
      await screen.findByRole('heading', { name: 'Nouvelle version disponible' })
    ).toBeInTheDocument()
    expect(
      screen.getByText("Recharge l'app pour continuer. Ta progression est gardée.")
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Recharger' })).toBeInTheDocument()
    expect(screen.queryByText('Trop ancien')).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  test('dès le démarrage (session) : même écran, pas « Pas de connexion »', async () => {
    fakeApi({
      'GET /auth/me': {
        status: 426,
        body: { errors: [{ code: 'E_CLIENT_OUTDATED', message: 'Trop ancien' }] },
      },
    })
    renderRoutes(routes, '/', { fetchSession: true })
    expect(
      await screen.findByRole('heading', { name: 'Nouvelle version disponible' })
    ).toBeInTheDocument()
    expect(screen.queryByText('Pas de connexion')).not.toBeInTheDocument()
  })

  test('nouvelle version téléchargée : bandeau, « Recharger » l’installe', async () => {
    await openCatalogue()
    expect(screen.queryByText('Nouvelle version disponible')).not.toBeInTheDocument()
    const apply = vi.fn()
    act(() => markUpdateReady(apply))
    expect(screen.getByText('Nouvelle version disponible')).toBeInTheDocument()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Recharger' }))
    expect(apply).toHaveBeenCalledTimes(1)
  })
})

describe('bandeau hors ligne', () => {
  test('copie relue : « Hors ligne · données du … », retiré quand le serveur répond', async () => {
    await openCatalogue()
    expect(screen.queryByText(/^Hors ligne/)).not.toBeInTheDocument()

    // Kinshasa (UTC+1) : 10 h UTC → 11:00
    act(() => markOffline('2026-12-14T10:00:00.000Z'))
    expect(screen.getByText(/^Hors ligne · données du 14 déc\..*11:00$/)).toBeInTheDocument()

    act(() => markOffline(null))
    expect(screen.getByText(/^Hors ligne · données du 14 déc\./)).toBeInTheDocument()
  })

  test('pas de date connue : « Hors ligne »', async () => {
    await openCatalogue()
    act(() => markOffline(null))
    expect(screen.getByText('Hors ligne')).toBeInTheDocument()
  })
})

describe('copies hors ligne effacées (téléphone partagé)', () => {
  test('déconnexion : copies effacées', async () => {
    fakeApi({
      'GET /onboarding': {
        status: 200,
        body: { data: { answers: {}, choices: { dailyMinutes: [5, 10, 15, 30] } } },
      },
      'POST /auth/logout': { status: 200, body: {} },
    })
    renderRoutes(routes, '/reglages', { user: makeUser() })
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Déconnexion' }))
    await waitFor(() => expect(cachesDelete).toHaveBeenCalledWith('yekola-api-v1'))
  })

  test('au démarrage, le serveur dit « personne » (401) : copies effacées', async () => {
    fakeApi({ 'GET /auth/me': { status: 401, body: { errors: [{ message: 'Non' }] } } })
    renderRoutes(routes, '/', { fetchSession: true })
    await waitFor(() => expect(cachesDelete).toHaveBeenCalledWith('yekola-api-v1'))
  })

  function SignInAs({ user }: { user: User }) {
    const { signIn, updateUser } = useAuth()
    return (
      <>
        <button type="button" onClick={() => signIn(user)}>
          connexion
        </button>
        <button type="button" onClick={() => updateUser({ ...user, xp: 99 })}>
          même compte
        </button>
      </>
    )
  }

  test('autre compte sur l’appareil : copies effacées ; même compte mis à jour : gardées', async () => {
    const other = makeUser({ id: 2, email: 'kevin@yekola.dev' })
    renderWithProviders(<SignInAs user={other} />, { user: makeUser({ id: 1 }) })
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'connexion' }))
    expect(cachesDelete).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: 'même compte' }))
    expect(cachesDelete).toHaveBeenCalledTimes(1)
  })
})

describe('installer l’app (réglages)', () => {
  function openSettings(user: User = makeUser()) {
    fakeApi({
      'GET /onboarding': {
        status: 200,
        body: { data: { answers: {}, choices: { dailyMinutes: [5, 10, 15, 30] } } },
      },
    })
    renderRoutes(routes, '/reglages', { user })
    return screen.findByRole('heading', { level: 1, name: 'Réglages' })
  }

  test('navigateur qui ne sait pas installer : pas de carte', async () => {
    await openSettings()
    expect(screen.queryByRole('region', { name: "Installer l'app" })).toBeNull()
  })

  test('Android : bouton, fenêtre du navigateur, puis « installée »', async () => {
    await openSettings()
    const { prompt, event } = announceInstall('accepted')
    expect(event.defaultPrevented).toBe(true)
    // L'écoute de l'état est branchée juste après l'affichage : React rattrape l'évènement
    const card = await screen.findByRole('region', { name: "Installer l'app" })
    await userEvent.setup().click(screen.getByRole('button', { name: "Installer l'app" }))
    expect(prompt).toHaveBeenCalledTimes(1)
    expect(await screen.findByText("L'app est installée sur cet appareil.")).toBeInTheDocument()
    expect(card).toBeInTheDocument()
  })

  test('Android, refusée : le bouton disparaît (l’évènement ne sert qu’une fois)', async () => {
    await openSettings()
    announceInstall('dismissed')
    await userEvent.setup().click(await screen.findByRole('button', { name: "Installer l'app" }))
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: "Installer l'app" })).toBeNull()
    )
  })

  test('iPhone : l’explication « Partager → Sur l’écran d’accueil »', async () => {
    asIphone()
    await openSettings()
    expect(
      screen.getByText("Sur iPhone : touche Partager, puis « Sur l'écran d'accueil ».")
    ).toBeInTheDocument()
  })

  test('invité : la carte aussi (dans les réglages)', async () => {
    asIphone()
    await openSettings(makeGuest())
    expect(screen.getByRole('region', { name: "Installer l'app" })).toBeInTheDocument()
  })
})

function passedResult(overrides: Partial<QuizResult> = {}): QuizResult {
  return {
    passed: true,
    score: 100,
    passScore: 80,
    correctCount: 3,
    total: 3,
    results: [],
    progress: { attempts: 1, bestScore: 100, completedAt: '2026-12-14T10:00:00.000Z' },
    next: { type: 'lesson', id: 4, title: 'Les paragraphes' },
    courseCompleted: false,
    unlocked: { id: 4, title: 'Les paragraphes' },
    rewards: null,
    ...overrides,
  }
}

function renderEnd(user: User | null, result: QuizResult = passedResult()) {
  return renderWithProviders(
    <MemoryRouter>
      <EndScreen
        result={result}
        courseSlug="html"
        questions={[]}
        firstAnswers={{}}
        retrying={false}
        onRetry={() => {}}
        onReread={() => {}}
      />
    </MemoryRouter>,
    { user }
  )
}

describe('installer l’app (fin de leçon réussie)', () => {
  test('élève : carte une seule fois par appareil, « Plus tard » la ferme', async () => {
    const api = fakeApi({})
    announceInstall()
    const first = renderEnd(makeUser())
    const card = screen.getByRole('region', { name: 'Installe Yekola sur ton téléphone' })
    expect(card).toBeInTheDocument()
    expect(localStorage.getItem(INSTALL_CARD_KEY)).not.toBeNull()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Plus tard' }))
    expect(screen.queryByRole('region', { name: 'Installe Yekola sur ton téléphone' })).toBeNull()
    first.unmount()

    renderEnd(makeUser())
    expect(screen.queryByRole('region', { name: 'Installe Yekola sur ton téléphone' })).toBeNull()
    expect(api.calls.length).toBeGreaterThan(0)
  })

  test('invité (il voit « Créer un profil ») : pas de carte', () => {
    fakeApi({})
    announceInstall()
    renderEnd(makeGuest())
    expect(screen.queryByRole('region', { name: 'Installe Yekola sur ton téléphone' })).toBeNull()
    expect(localStorage.getItem(INSTALL_CARD_KEY)).toBeNull()
  })

  test('leçon ratée, ou navigateur qui ne sait pas installer : pas de carte', () => {
    fakeApi({})
    const failed = renderEnd(makeUser(), passedResult({ passed: false, score: 33 }))
    announceInstall()
    failed.unmount()
    renderEnd(makeUser(), passedResult({ passed: false, score: 33 }))
    expect(screen.queryByRole('region', { name: 'Installe Yekola sur ton téléphone' })).toBeNull()

    resetInstall()
    renderEnd(makeUser())
    expect(screen.queryByRole('region', { name: 'Installe Yekola sur ton téléphone' })).toBeNull()
    expect(localStorage.getItem(INSTALL_CARD_KEY)).toBeNull()
  })
})

/** Appels de préchargement (en-tête X-Yekola-Prefetch). */
function prefetched(api: ReturnType<typeof fakeApi>) {
  const paths = []
  for (const call of api.calls) {
    if (call.headers['X-Yekola-Prefetch'] === '1') {
      paths.push(call.path)
    }
  }
  return paths
}

describe('prochaine leçon gardée pour le hors ligne', () => {
  function pathApi() {
    return fakeApi({
      'GET /courses/html': { status: 200, body: { data: makePlan() } },
      'GET /lessons/3': { status: 200, body: { data: {} } },
      'GET /lessons/4': { status: 200, body: { data: {} } },
    })
  }

  test('chemin du cours (élève inscrit) : la prochaine leçon est préchargée', async () => {
    const api = pathApi()
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    await screen.findByRole('heading', { name: 'HTML' })
    await waitFor(() => expect(prefetched(api)).toEqual(['/lessons/3']))
  })

  test('invité, élève pas inscrit, économie de données ou sans réseau : rien', async () => {
    const cases: [User, boolean, boolean, boolean][] = [
      [makeGuest(), true, false, true],
      [makeUser(), false, false, true],
      [makeUser(), true, true, true],
      [makeUser(), true, false, false],
    ]
    for (const [user, enrolled, saveData, online] of cases) {
      const api = fakeApi({
        'GET /courses/html': {
          status: 200,
          body: { data: makePlan({ enrolled, preview: !enrolled }) },
        },
        'GET /lessons/3': { status: 200, body: { data: {} } },
      })
      Object.defineProperty(navigator, 'connection', { value: { saveData }, configurable: true })
      vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online)
      const view = renderRoutes(routes, '/cours/html', { user })
      await screen.findByRole('heading', { name: 'HTML' })
      await new Promise((resolve) => setTimeout(resolve, 20))
      expect(prefetched(api)).toEqual([])
      view.unmount()
      vi.restoreAllMocks()
    }
    Reflect.deleteProperty(navigator, 'connection')
  })

  test('fin de leçon réussie : la suivante est préchargée ; ratée : rien', async () => {
    const api = fakeApi({ 'GET /lessons/4': { status: 200, body: { data: {} } } })
    const failed = renderEnd(makeUser(), passedResult({ passed: false, score: 33 }))
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(prefetched(api)).toEqual([])
    failed.unmount()
    renderEnd(makeUser())
    await waitFor(() => expect(prefetched(api)).toEqual(['/lessons/4']))
  })
})

describe('cadenas qui s’ouvre', () => {
  test('la leçon débloquée par le serveur ouvre son cadenas, une seule fois', async () => {
    fakeApi({ 'GET /courses/html': { status: 200, body: { data: makePlan() } } })
    markLessonDone(2, 3)
    const first = renderRoutes(routes, '/cours/html', { user: makeUser() })
    await screen.findByRole('heading', { name: 'HTML' })
    const locks = screen.getAllByTestId('unlocking')
    expect(locks).toHaveLength(1)
    expect(locks[0]?.closest('button')).toHaveAccessibleName(/Les titres/)
    expect(locks[0]).toHaveAttribute('aria-hidden', 'true')
    first.unmount()

    renderRoutes(routes, '/cours/html', { user: makeUser() })
    await screen.findByRole('heading', { name: 'HTML' })
    expect(screen.queryByTestId('unlocking')).toBeNull()
  })

  test('leçon refaite (rien de débloqué) : pas de cadenas', async () => {
    fakeApi({ 'GET /courses/html': { status: 200, body: { data: makePlan() } } })
    markLessonDone(2, null)
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    await screen.findByRole('heading', { name: 'HTML' })
    expect(screen.queryByTestId('unlocking')).toBeNull()
  })
})
