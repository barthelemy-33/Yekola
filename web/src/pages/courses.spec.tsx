import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routes } from '../router.tsx'
import { makeUser, renderRoutes } from '../test/render.tsx'
import { apiErrors, fakeApi } from '../test/fake_api.ts'
import { makePlan, makeSummary } from '../test/courses.ts'
import { setMedia } from '../test/media.ts'
import { REDUCED_MOTION_QUERY } from '../lib/motion.ts'
import { WIDE_QUERY } from '../lib/use_media.ts'
import { vibrationsEnabled } from '../lib/vibration.ts'
import { fakeVibrate, removeVibrate } from '../test/vibrate.ts'

function currentUrl(router: { state: { location: { pathname: string; search: string } } }) {
  return router.state.location.pathname + router.state.location.search
}

const scrollIntoView = vi.fn()

beforeEach(() => {
  scrollIntoView.mockReset()
  Element.prototype.scrollIntoView = scrollIntoView
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const COURSES = [
  makeSummary({ slug: 'html', title: 'HTML' }),
  makeSummary({ slug: 'css', title: 'CSS', icon: 'css' }),
  makeSummary({ slug: 'word', title: 'Word', category: 'bureautique', icon: null }),
]

describe('catalogue', () => {
  test('visiteur : cours de sa langue, rangés par catégorie, « Commencer » ouvre le chemin', async () => {
    const api = fakeApi({ 'GET /courses?language=fr': { status: 200, body: { data: COURSES } } })
    renderRoutes(routes, '/cours')

    expect(await screen.findByRole('heading', { name: 'Programmation' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Bureautique' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'HTML' })).toBeInTheDocument()
    expect(screen.getAllByText('52 leçons')).toHaveLength(3)
    expect(screen.getByRole('link', { name: 'Commencer le cours HTML' })).toHaveAttribute(
      'href',
      '/cours/html'
    )
    // Badges à nous : HTML et CSS ont le leur, un cours inconnu a celui par défaut.
    const badges = []
    for (const badge of document.querySelectorAll('[data-badge]')) {
      badges.push(badge.getAttribute('data-badge'))
    }
    expect(badges).toEqual(['html', 'css', 'default'])
    expect(api.callsTo('GET /courses?language=fr')).toHaveLength(1)
    // Carte visiteur en haut sur téléphone ? Non : le catalogue reste léger.
    expect(screen.queryByText('Crée un profil pour garder ta progression')).toBeNull()
  })

  test('visiteur en anglais : ?language=en', async () => {
    localStorage.setItem('yekola-lang', 'en')
    const api = fakeApi({ 'GET /courses?language=en': { status: 200, body: { data: [] } } })
    renderRoutes(routes, '/cours')
    expect(await screen.findByText('No courses in this language yet.')).toBeInTheDocument()
    expect(api.callsTo('GET /courses?language=en')).toHaveLength(1)
  })

  test('élève : « Commencer » l’inscrit au cours puis ouvre le chemin', async () => {
    const api = fakeApi({
      'GET /courses': { status: 200, body: { data: COURSES } },
      'POST /courses/css/enroll': { status: 201, body: { data: { enrolled: true } } },
      'GET /courses/css': { status: 200, body: { data: makePlan({ slug: 'css', title: 'CSS' }) } },
    })
    const { router } = renderRoutes(routes, '/cours', { user: makeUser() })
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Commencer le cours CSS' }))

    await waitFor(() => expect(currentUrl(router)).toBe('/cours/css'))
    expect(api.callsTo('POST /courses/css/enroll')).toHaveLength(1)
    expect(api.callsTo('POST /courses/css/enroll')[0]?.headers['X-CSRF-TOKEN']).toBe('jeton')
    // Le catalogue a aussi un titre « CSS » (sa carte) : on attend qu'il soit parti,
    // sinon le titre trouvé peut être celui du catalogue, retiré juste après.
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Commencer le cours CSS' })).toBeNull()
    )
    expect(await screen.findByRole('heading', { name: 'CSS' })).toBeInTheDocument()
  })

  test('inscription refusée : message, on reste sur le catalogue', async () => {
    fakeApi({
      'GET /courses': { status: 200, body: { data: COURSES } },
      'POST /courses/html/enroll': {
        status: 404,
        body: apiErrors({ code: 'E_NOT_FOUND', message: 'Cours introuvable.' }),
      },
    })
    const { router } = renderRoutes(routes, '/cours', { user: makeUser() })
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Commencer le cours HTML' }))
    expect(await screen.findByText('Cours introuvable.')).toBeInTheDocument()
    expect(currentUrl(router)).toBe('/cours')
  })

  test('cours suivi : progression et « Continuer »', async () => {
    fakeApi({
      'GET /courses': {
        status: 200,
        body: { data: [makeSummary({ enrolled: true, percent: 40 })] },
      },
    })
    renderRoutes(routes, '/cours', { user: makeUser() })
    expect(await screen.findByRole('link', { name: 'Continuer le cours HTML' })).toHaveAttribute(
      'href',
      '/cours/html'
    )
    expect(screen.getByRole('progressbar', { name: 'HTML' })).toHaveAttribute('aria-valuenow', '40')
    expect(screen.getByText('40 % terminé')).toBeInTheDocument()
  })

  test('pas de réseau : « Pas de connexion », puis Réessayer recharge', async () => {
    let calls = 0
    fakeApi({
      'GET /courses?language=fr': () => {
        calls++
        if (calls === 1) {
          return { status: 503 }
        }
        return { status: 200, body: { data: COURSES } }
      },
    })
    renderRoutes(routes, '/cours')
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('heading', { name: 'HTML' })).toBeInTheDocument()
  })

  test('élève sans onboarding : renvoyé vers l’onboarding', async () => {
    fakeApi({ 'GET /onboarding': { status: 200, body: { data: { choices: {} } } } })
    const { router } = renderRoutes(routes, '/cours', {
      user: makeUser({ onboardingCompletedAt: null }),
    })
    await waitFor(() => expect(currentUrl(router)).toBe('/bienvenue'))
  })
})

describe('chemin du cours', () => {
  function pathApi(plan = makePlan(), route = 'GET /courses/html') {
    return fakeApi({ [route]: { status: 200, body: { data: plan } } })
  }

  test('liste des nœuds dans l’ordre, avec des noms lisibles', async () => {
    pathApi()
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    await screen.findByRole('heading', { name: 'HTML' })
    expect(screen.getAllByRole('list').length).toBeGreaterThanOrEqual(2)

    const names = []
    for (const button of screen.getAllByRole('button', { expanded: false })) {
      names.push(button.getAttribute('aria-label'))
    }
    expect(names).toEqual([
      'Introduction, C’est quoi HTML ?, terminée',
      'Leçon 1, Ma première page, terminée',
      'Leçon 2, Les titres, prochaine leçon',
      'Leçon 3, Les paragraphes, verrouillée',
      'Exercice de fin de niveau, Ma page de présentation, ouvert',
      'Rappel, Rappel, verrouillée',
      'Leçon 1, Les liens, verrouillée',
      'Exercice de fin de niveau, Ma galerie, verrouillé',
    ])
    // Bannière : cours et niveau de la prochaine leçon.
    expect(screen.getByText('HTML · Niveau débutant')).toBeInTheDocument()
    expect(screen.getByText('Les bases d’une page web')).toBeInTheDocument()
    // Séparateur visible du 2e niveau.
    expect(screen.getByRole('heading', { name: 'Niveau intermédiaire' })).toBeInTheDocument()
  })

  test('défile en douceur jusqu’à la prochaine leçon', async () => {
    pathApi()
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    await screen.findByRole('button', { name: /Les titres, prochaine leçon/ })
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1))
    expect(scrollIntoView.mock.contexts[0]).toBe(
      screen.getByRole('button', { name: /prochaine leçon/ })
    )
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior: 'smooth' })
  })

  test('moins de mouvement : défilement instantané', async () => {
    setMedia(REDUCED_MOTION_QUERY, true)
    pathApi()
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    await waitFor(() =>
      expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior: 'instant' })
    )
  })

  test('toucher un nœud : carte avec l’action selon son état', async () => {
    pathApi()
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    const user = userEvent.setup()

    const next = await screen.findByRole('button', { name: /Les titres, prochaine leçon/ })
    await user.click(next)
    expect(next).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: 'Commencer' })).toHaveAttribute('href', '/lecons/3')

    await user.click(screen.getByRole('button', { name: /Ma première page, terminée/ }))
    // Une seule carte ouverte à la fois.
    expect(next).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('link', { name: 'Réviser' })).toHaveAttribute('href', '/lecons/2')

    await user.click(screen.getByRole('button', { name: /Les paragraphes, verrouillée/ }))
    expect(screen.getByText("Termine d'abord la leçon précédente.")).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Ma page de présentation, ouvert/ }))
    expect(screen.getByRole('link', { name: 'Passer le test' })).toHaveAttribute(
      'href',
      '/exercices/7'
    )

    await user.click(screen.getByRole('button', { name: /Ma galerie, verrouillé/ }))
    expect(screen.getByText("Valide d'abord le niveau précédent.")).toBeInTheDocument()

    // Toucher de nouveau referme la carte.
    await user.click(screen.getByRole('button', { name: /Ma galerie, verrouillé/ }))
    expect(screen.queryByText("Valide d'abord le niveau précédent.")).toBeNull()
  })

  test('exercice réussi : « Refaire le test »', async () => {
    const plan = makePlan()
    const level = plan.levels[0]
    if (level) {
      level.exercise = { id: 7, title: 'Ma page de présentation', status: 'completed' }
    }
    pathApi(plan)
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: /Ma page de présentation, réussi/ }))
    expect(screen.getByRole('link', { name: 'Refaire le test' })).toHaveAttribute(
      'href',
      '/exercices/7'
    )
  })

  test('visiteur : aperçu, carte « Crée un profil » en haut et sur les nœuds', async () => {
    const api = pathApi(
      makePlan({ enrolled: false, preview: true, startedAt: null }),
      'GET /courses/html?language=fr'
    )
    renderRoutes(routes, '/cours/html')
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: /Les titres, prochaine leçon/ }))

    const cards = screen.getAllByRole('heading', {
      name: 'Crée un profil pour garder ta progression',
    })
    expect(cards).toHaveLength(2)
    const signups = screen.getAllByRole('link', { name: 'Créer un compte' })
    expect(signups[0]).toHaveAttribute('href', '/inscription?suite=%2Fcours%2Fhtml')
    expect(screen.getAllByRole('link', { name: 'Se connecter' })[0]).toHaveAttribute(
      'href',
      '/connexion?suite=%2Fcours%2Fhtml'
    )
    // Jamais de lien vers une leçon pour un visiteur en F3.
    expect(screen.queryByRole('link', { name: 'Commencer' })).toBeNull()
    expect(api.callsTo('GET /courses/html?language=fr')).toHaveLength(1)
  })

  test('élève pas inscrit : « Commencer ce cours » l’inscrit et recharge le chemin', async () => {
    let enrolled = false
    const api = fakeApi({
      'GET /courses/html': () => {
        if (enrolled) {
          return { status: 200, body: { data: makePlan() } }
        }
        return { status: 200, body: { data: makePlan({ enrolled: false, preview: true }) } }
      },
      'POST /courses/html/enroll': () => {
        enrolled = true
        return { status: 201, body: { data: { enrolled: true } } }
      },
    })
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    const user = userEvent.setup()
    expect(
      await screen.findByRole('heading', { name: 'Tu ne suis pas encore ce cours' })
    ).toBeInTheDocument()

    // Sur un nœud aussi, l'action est de commencer le cours.
    await user.click(screen.getByRole('button', { name: /Les titres, prochaine leçon/ }))
    const buttons = screen.getAllByRole('button', { name: 'Commencer ce cours' })
    expect(buttons).toHaveLength(2)

    await user.click(buttons[0] as HTMLElement)
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: 'Tu ne suis pas encore ce cours' })).toBeNull()
    )
    expect(api.callsTo('POST /courses/html/enroll')).toHaveLength(1)
    expect(api.callsTo('GET /courses/html')).toHaveLength(2)
  })

  test('Guide : notions du niveau, Échap ferme et rend le focus', async () => {
    pathApi()
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    const user = userEvent.setup()
    const guide = await screen.findByRole('button', { name: 'Guide' })
    await user.click(guide)

    const dialog = screen.getByRole('dialog', { name: 'Rappel du niveau' })
    const items = []
    for (const item of within(dialog).getAllByRole('listitem')) {
      items.push(item.textContent)
    }
    expect(items).toEqual(['Ma première page', 'Les titres', 'Les paragraphes'])
    expect(within(dialog).getByRole('link', { name: "Relire l'introduction" })).toHaveAttribute(
      'href',
      '/lecons/1'
    )
    expect(within(dialog).getByRole('button', { name: 'Fermer' })).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(guide).toHaveFocus()
  })

  test('Guide pour un visiteur : pas de lien vers une leçon', async () => {
    pathApi(makePlan({ enrolled: false, preview: true }), 'GET /courses/html?language=fr')
    renderRoutes(routes, '/cours/html')
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Guide' }))
    expect(within(screen.getByRole('dialog')).queryByRole('link')).toBeNull()
  })

  test('niveau sauté par test : badge « Validé par test »', async () => {
    const plan = makePlan()
    const level = plan.levels[0]
    if (level) {
      level.status = 'validated'
      level.validationMethod = 'saute_par_test'
    }
    pathApi(plan)
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    expect(await screen.findByText('Validé par test')).toBeInTheDocument()
  })

  test('cours terminé : bravo', async () => {
    const plan = makePlan()
    plan.progress = { percent: 100, next: null, courseCompleted: true }
    pathApi(plan)
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    expect(await screen.findByText('Bravo, tu as terminé ce cours !')).toBeInTheDocument()
    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  test('cours inconnu : « Cours introuvable »', async () => {
    fakeApi({})
    renderRoutes(routes, '/cours/rien', { user: makeUser() })
    expect(await screen.findByRole('heading', { name: 'Cours introuvable' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir les cours' })).toHaveAttribute('href', '/cours')
    expect(localStorage.getItem('yekola-cours')).toBeNull()
  })

  test('le cours ouvert devient « Mon cours » sur l’appareil', async () => {
    pathApi()
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    await screen.findByRole('heading', { name: 'HTML' })
    expect(localStorage.getItem('yekola-cours')).toBe('html')
  })

  test('grand écran : panneau de droite avec la progression', async () => {
    setMedia(WIDE_QUERY, true)
    pathApi()
    renderRoutes(routes, '/cours/html', { user: makeUser({ emailVerified: false }) })
    await screen.findByRole('heading', { name: 'Ma progression' })
    const panel = screen.getByRole('complementary')
    expect(within(panel).getByRole('progressbar', { name: 'HTML' })).toHaveAttribute(
      'aria-valuenow',
      '25'
    )
    expect(within(panel).getByText('Niveau débutant')).toBeInTheDocument()
    // Le bandeau email est dans le panneau, une seule fois.
    expect(screen.getAllByText('Vérifie ton email pour pouvoir faire les exercices.')).toHaveLength(
      1
    )
  })

  test('téléphone : pas de panneau de droite', async () => {
    pathApi()
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    await screen.findByRole('heading', { name: 'HTML' })
    expect(screen.queryByRole('complementary')).toBeNull()
  })
})

describe('« Mon cours » et menu', () => {
  test('ouvre le dernier cours ouvert sur l’appareil', async () => {
    localStorage.setItem('yekola-cours', 'css')
    fakeApi({
      'GET /courses': {
        status: 200,
        body: {
          data: [makeSummary({ enrolled: true }), makeSummary({ slug: 'css', title: 'CSS' })],
        },
      },
      'GET /courses/css': { status: 200, body: { data: makePlan({ slug: 'css', title: 'CSS' }) } },
    })
    renderRoutes(routes, '/apprendre', { user: makeUser() })
    expect(await screen.findByRole('heading', { name: 'CSS' })).toBeInTheDocument()
  })

  test('sinon le premier cours suivi', async () => {
    fakeApi({
      'GET /courses': {
        status: 200,
        body: {
          data: [makeSummary({ slug: 'css', title: 'CSS' }), makeSummary({ enrolled: true })],
        },
      },
      'GET /courses/html': { status: 200, body: { data: makePlan() } },
    })
    renderRoutes(routes, '/apprendre', { user: makeUser() })
    expect(await screen.findByRole('heading', { name: 'HTML' })).toBeInTheDocument()
  })

  test('aucun cours suivi : bonjour et le catalogue', async () => {
    fakeApi({ 'GET /courses': { status: 200, body: { data: COURSES } } })
    renderRoutes(routes, '/apprendre', { user: makeUser() })
    expect(
      await screen.findByRole('heading', { name: 'Bonjour Mado Kabeya !' })
    ).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Commencer le cours HTML' })).toBeVisible()
  })

  test('menu : entrée active, « Mon cours » du visiteur vers son dernier cours', async () => {
    localStorage.setItem('yekola-cours', 'html')
    fakeApi({ 'GET /courses?language=fr': { status: 200, body: { data: COURSES } } })
    renderRoutes(routes, '/cours')
    const nav = await screen.findByRole('navigation', { name: 'Navigation principale' })
    expect(within(nav).getByRole('link', { name: 'Cours' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Mon cours' })).toHaveAttribute(
      'href',
      '/cours/html'
    )
    expect(within(nav).getByRole('link', { name: 'Mon cours' })).not.toHaveAttribute('aria-current')
  })

  test('menu : « Mon cours » d’un élève vers /apprendre', async () => {
    fakeApi({ 'GET /courses': { status: 200, body: { data: COURSES } } })
    renderRoutes(routes, '/cours', { user: makeUser() })
    const nav = await screen.findByRole('navigation', { name: 'Navigation principale' })
    expect(within(nav).getByRole('link', { name: 'Mon cours' })).toHaveAttribute(
      'href',
      '/apprendre'
    )
  })
})

describe('Profil et leçon', () => {
  test('profil élève : cours suivis avec progression, thème, langue', async () => {
    fakeApi({
      'GET /courses': {
        status: 200,
        body: {
          data: [
            makeSummary({ enrolled: true, percent: 30 }),
            makeSummary({ slug: 'css', title: 'CSS' }),
          ],
        },
      },
    })
    renderRoutes(routes, '/profil', { user: makeUser() })
    expect(await screen.findByRole('link', { name: /HTML/ })).toHaveAttribute('href', '/cours/html')
    expect(screen.queryByRole('link', { name: /CSS/ })).toBeNull()
    expect(screen.getByText('mado@yekola.dev')).toBeInTheDocument()

    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Sombre' }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(screen.getByRole('button', { name: 'Sombre' })).toHaveAttribute('aria-pressed', 'true')
  })

  test('profil : réglage « Effets » (normal / réduits), gardé et appliqué tout de suite', async () => {
    fakeApi({ 'GET /courses': { status: 200, body: { data: [] } } })
    renderRoutes(routes, '/profil', { user: makeUser() })
    const group = await screen.findByRole('group', { name: 'Effets' })
    const normal = within(group).getByRole('button', { name: 'Normal' })
    const reduced = within(group).getByRole('button', { name: 'Réduits' })
    expect(normal).toHaveAttribute('aria-pressed', 'true')

    const user = userEvent.setup()
    await user.click(reduced)
    expect(reduced).toHaveAttribute('aria-pressed', 'true')
    expect(document.documentElement).toHaveAttribute('data-effects', 'reduced')
    expect(localStorage.getItem('yekola-effets')).toBe('reduced')
    await user.click(normal)
    expect(document.documentElement).not.toHaveAttribute('data-effects')
  })

  test('profil : réglage « Vibrations » seulement si le téléphone sait vibrer', async () => {
    fakeApi({ 'GET /courses': { status: 200, body: { data: [] } } })
    const iphone = renderRoutes(routes, '/profil', { user: makeUser() })
    await screen.findByRole('group', { name: 'Effets' })
    expect(screen.queryByRole('group', { name: 'Vibrations' })).toBeNull()
    iphone.unmount()

    fakeVibrate()
    try {
      renderRoutes(routes, '/profil', { user: makeUser() })
      const group = await screen.findByRole('group', { name: 'Vibrations' })
      const on = within(group).getByRole('button', { name: 'Activées' })
      const off = within(group).getByRole('button', { name: 'Désactivées' })
      expect(on).toHaveAttribute('aria-pressed', 'true')
      const user = userEvent.setup()
      await user.click(off)
      expect(off).toHaveAttribute('aria-pressed', 'true')
      expect(vibrationsEnabled()).toBe(false)
      await user.click(on)
      expect(vibrationsEnabled()).toBe(true)
    } finally {
      removeVibrate()
    }
  })

  test('profil élève sans cours : lien vers le catalogue', async () => {
    fakeApi({ 'GET /courses': { status: 200, body: { data: [makeSummary()] } } })
    renderRoutes(routes, '/profil', { user: makeUser() })
    expect(await screen.findByText(/Tu ne suis encore aucun cours/)).toBeInTheDocument()
  })

  test('profil visiteur : carte « Crée un profil », réglages, pas de déconnexion', async () => {
    const api = fakeApi({})
    renderRoutes(routes, '/profil')
    expect(
      await screen.findByRole('heading', { name: 'Crée un profil pour garder ta progression' })
    ).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Thème' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Déconnexion' })).toBeNull()
    expect(api.calls).toHaveLength(0)
  })

  test('exercice : « arrive bientôt », retour vers Mon cours', async () => {
    fakeApi({})
    renderRoutes(routes, '/exercices/7', { user: makeUser() })
    expect(
      await screen.findByRole('heading', { name: "L'exercice arrive bientôt" })
    ).toBeInTheDocument()
    // Flèche en haut et bouton : tous deux vers « Mon cours ».
    const links = screen.getAllByRole('link', { name: 'Retour au chemin' })
    expect(links).toHaveLength(2)
    for (const link of links) {
      expect(link).toHaveAttribute('href', '/apprendre')
    }
  })
})
