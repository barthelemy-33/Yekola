import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routes } from '../router.tsx'
import { makeGuest, makeUser, renderRoutes } from '../test/render.tsx'
import { apiErrors, fakeApi } from '../test/fake_api.ts'
import { setMedia } from '../test/media.ts'
import { listenForInstall, resetInstall } from '../lib/install.ts'
import { contactEmail } from '../lib/contact.ts'
import { LEGAL } from './legal_texts.ts'
import { clockSector, OnboardingIcon } from '../components/onboarding_icons.tsx'

// Comme main.tsx : l'évènement d'installation est écouté dès le départ
listenForInstall()

beforeEach(() => {
  resetInstall()
})

afterEach(() => {
  vi.unstubAllEnvs()
})

function currentUrl(router: { state: { location: { pathname: string } } }) {
  return router.state.location.pathname
}

function announceInstall() {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt: vi.fn(async () => {}),
    userChoice: Promise.resolve({ outcome: 'accepted' }),
  })
  act(() => {
    window.dispatchEvent(event)
  })
}

const FEATURE_TITLES_FR = [
  'Des leçons courtes',
  'Corrigé tout de suite',
  'Même sans connexion',
  'Gratuit pour commencer',
  "Installe l'app",
]

describe('accueil v2 : sections', () => {
  test('le haut ne change pas, puis 5 sections avec leur icône, dans l’ordre', () => {
    fakeApi({})
    renderRoutes(routes, '/', { user: null })
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Apprends le numérique, pas à pas.'
    )
    expect(screen.getByRole('button', { name: 'Continuer' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Créer un compte' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: "J'ai déjà un compte" })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'English' })).toBeInTheDocument()

    const titles = []
    for (const heading of screen.getAllByRole('heading', { level: 2 })) {
      titles.push(heading.textContent)
    }
    expect(titles).toEqual([...FEATURE_TITLES_FR, 'Prêt à commencer ?'])
    const drawings = new Set<string>()
    for (const id of ['short', 'feedback', 'offline', 'free', 'install']) {
      const section = screen.getByTestId(`feature-${id}`)
      // Une icône SVG à nous, décorative, différente pour chaque section
      const svg = section.querySelector('svg')
      expect(svg, id).not.toBeNull()
      expect(svg?.getAttribute('aria-hidden')).toBe('true')
      drawings.add(svg?.innerHTML ?? '')
    }
    expect(drawings.size).toBe(5)
  })

  test('honnête : hors ligne, le QCM et la vérification attendent internet ; gratuit « pour commencer » seulement', () => {
    fakeApi({})
    renderRoutes(routes, '/', { user: null })
    expect(screen.getByTestId('feature-offline')).toHaveTextContent(
      "Les QCM et la vérification attendent le retour d'internet."
    )
    const free = screen.getByTestId('feature-free')
    expect(free).toHaveTextContent('deux leçons sans compte')
    expect(document.body.textContent).not.toMatch(/toujours|à vie/i)
  })

  test('en anglais : les mêmes sections, traduites', async () => {
    fakeApi({})
    renderRoutes(routes, '/', { user: null })
    await userEvent.setup().click(screen.getByRole('button', { name: 'English' }))
    expect(await screen.findByRole('heading', { name: 'Short lessons' })).toBeInTheDocument()
    for (const name of [
      'Corrected right away',
      'Even offline',
      'Free to start',
      'Install the app',
    ]) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument()
    }
    expect(screen.getByRole('button', { name: 'Try a lesson' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute(
      'href',
      '/confidentialite'
    )
  })
})

describe('accueil v2 : « Installe l’app »', () => {
  test('le navigateur sait installer : bouton « Installer l’app »', () => {
    fakeApi({})
    renderRoutes(routes, '/', { user: null })
    announceInstall()
    expect(
      within(screen.getByTestId('feature-install')).getByRole('button', { name: "Installer l'app" })
    ).toBeInTheDocument()
  })

  test('iPhone : l’explication « Partager »', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15'
    )
    fakeApi({})
    renderRoutes(routes, '/', { user: null })
    expect(screen.getByTestId('feature-install')).toHaveTextContent('touche Partager')
    vi.restoreAllMocks()
  })

  test('ordinateur sans installation possible : « ouvre Yekola sur ton téléphone »', () => {
    fakeApi({})
    renderRoutes(routes, '/', { user: null })
    const section = screen.getByTestId('feature-install')
    expect(section).toHaveTextContent("Ouvre Yekola sur ton téléphone pour l'installer.")
    expect(within(section).queryByRole('button')).toBeNull()
  })

  test('déjà ouverte en app : la section disparaît', () => {
    setMedia('(display-mode: standalone)', true)
    fakeApi({})
    renderRoutes(routes, '/', { user: null })
    expect(screen.queryByTestId('feature-install')).toBeNull()
    expect(screen.getByTestId('feature-free')).toBeInTheDocument()
  })
})

describe('accueil v2 : rappel en bas', () => {
  test('« Essayer une leçon » crée un invité, comme « Continuer »', async () => {
    const api = fakeApi({
      'POST /guests': {
        status: 201,
        body: { data: makeGuest({ onboardingCompletedAt: null }) },
      },
      'GET /onboarding': { status: 200, body: { data: { choices: {} } } },
    })
    const { router } = renderRoutes(routes, '/', { user: null })
    await userEvent.setup().click(screen.getByRole('button', { name: 'Essayer une leçon' }))
    await waitFor(() => expect(currentUrl(router)).toBe('/bienvenue'))
    expect(api.callsTo('POST /guests')).toHaveLength(1)
  })

  test('erreur : affichée à côté du bouton utilisé, une seule fois', async () => {
    fakeApi({
      'POST /guests': {
        status: 429,
        body: apiErrors({ code: 'E_TOO_MANY_REQUESTS', message: 'Trop de tentatives.' }),
      },
    })
    renderRoutes(routes, '/', { user: null })
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Essayer une leçon' }))
    const cta = screen.getByRole('region', { name: 'Prêt à commencer ?' })
    expect(await within(cta).findByText('Trop de tentatives.')).toBeInTheDocument()
    expect(screen.getAllByText('Trop de tentatives.')).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Continuer' }))
    await waitFor(() => expect(within(cta).queryByText('Trop de tentatives.')).toBeNull())
    expect(screen.getAllByText('Trop de tentatives.')).toHaveLength(1)
  })
})

describe('accueil v2 : bas de page', () => {
  test('Confidentialité et Conditions ; Contact caché sans adresse réglée', () => {
    vi.stubEnv('VITE_CONTACT_EMAIL', '')
    fakeApi({})
    renderRoutes(routes, '/', { user: null })
    const footer = screen.getByRole('navigation', { name: 'Informations' })
    expect(within(footer).getByRole('link', { name: 'Confidentialité' })).toHaveAttribute(
      'href',
      '/confidentialite'
    )
    expect(within(footer).getByRole('link', { name: 'Conditions' })).toHaveAttribute(
      'href',
      '/conditions'
    )
    expect(within(footer).queryByRole('link', { name: 'Contact' })).toBeNull()
  })

  test('Contact : lien email avec VITE_CONTACT_EMAIL', () => {
    vi.stubEnv('VITE_CONTACT_EMAIL', 'bonjour@exemple.org')
    fakeApi({})
    renderRoutes(routes, '/', { user: null })
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute(
      'href',
      'mailto:bonjour@exemple.org'
    )
  })

  test('adresse de contact : seulement une adresse valable', () => {
    expect(contactEmail(' bonjour@exemple.org ')).toBe('bonjour@exemple.org')
    for (const value of [undefined, '', 'bonjour', 'a@b', 'a b@c.d', '@exemple.org', 42]) {
      expect(contactEmail(value), String(value)).toBeNull()
    }
  })
})

describe('pages Confidentialité et Conditions', () => {
  test('Confidentialité : les données gardées et tous les services', async () => {
    fakeApi({})
    renderRoutes(routes, '/confidentialite', { user: null })
    expect(await screen.findByRole('heading', { level: 1, name: 'Confidentialité' })).toBeVisible()
    expect(screen.getByText(/Mise à jour : 15 décembre 2026/)).toBeInTheDocument()
    const text = document.body.textContent ?? ''
    for (const word of [
      'ton nom',
      'ton adresse email',
      'ta progression',
      'fuseau horaire',
      'onboarding',
      'Brevo',
      'Google',
      'hébergeur',
      'Sentry',
      '30 jours sans activité',
    ]) {
      expect(text.toLowerCase(), word).toContain(word.toLowerCase())
    }
    expect(screen.getByRole('link', { name: 'Conditions' })).toHaveAttribute('href', '/conditions')
  })

  test('Conditions : « gratuit pour commencer », sans promesse de gratuité pour toujours', async () => {
    fakeApi({})
    renderRoutes(routes, '/conditions', { user: null })
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Conditions d’utilisation' })
    ).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Gratuit pour commencer' })).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/toujours|à vie/i)
    expect(screen.getByRole('link', { name: 'Confidentialité' })).toHaveAttribute(
      'href',
      '/confidentialite'
    )
  })

  test('ouvertes aussi à un élève connecté (pas renvoyé vers son cours)', async () => {
    fakeApi({})
    const { router } = renderRoutes(routes, '/confidentialite', { user: makeUser() })
    expect(await screen.findByRole('heading', { level: 1, name: 'Confidentialité' })).toBeVisible()
    expect(currentUrl(router)).toBe('/confidentialite')
  })

  test('en anglais, et contact affiché quand l’adresse est réglée', async () => {
    vi.stubEnv('VITE_CONTACT_EMAIL', 'hello@example.org')
    fakeApi({})
    localStorage.setItem('yekola-lang', 'en')
    renderRoutes(routes, '/conditions', { user: makeUser({ locale: 'en' }) })
    await userEvent.setup().click(await screen.findByRole('link', { name: 'Privacy' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'hello@example.org' })).toHaveAttribute(
      'href',
      'mailto:hello@example.org'
    )
  })

  test('les deux langues ont les mêmes sections (rien d’oublié en traduisant)', () => {
    for (const kind of ['privacy', 'terms'] as const) {
      const fr = LEGAL.fr[kind].sections
      const en = LEGAL.en[kind].sections
      expect(en.length, kind).toBe(fr.length)
      for (let index = 0; index < fr.length; index++) {
        expect(en[index]?.items?.length, `${kind} ${index}`).toBe(fr[index]?.items?.length)
        expect(en[index]?.paragraphs?.length, `${kind} ${index}`).toBe(
          fr[index]?.paragraphs?.length
        )
      }
    }
  })
})

describe('onboarding : une icône par réponse', () => {
  const ALL = {
    goal: [
      'trouver_emploi',
      'changer_de_metier',
      'freelance',
      'creer_projet',
      'etudes',
      'curiosite',
    ],
    experience: ['jamais', 'un_peu', 'bases', 'regulier'],
    dailyMinutes: [5, 10, 15, 30],
    source: [
      'bouche_a_oreille',
      'whatsapp',
      'facebook',
      'tiktok',
      'youtube',
      'instagram',
      'telegram',
      'ecole',
      'recherche',
      'autre',
    ],
  }

  test('chaque réponse de chaque question a son icône, décorative, à côté de son libellé', async () => {
    fakeApi({ 'GET /onboarding': { status: 200, body: { data: { choices: ALL } } } })
    renderRoutes(routes, '/bienvenue', { user: makeUser({ onboardingCompletedAt: null }) })
    const user = userEvent.setup()
    for (const question of ['goal', 'experience', 'dailyMinutes', 'source'] as const) {
      const list = await screen.findAllByRole('button', { pressed: false })
      expect(list).toHaveLength(ALL[question].length)
      for (const choice of ALL[question]) {
        const icon = screen.getByTestId(`onboarding-icon-${question}-${choice}`)
        expect(icon.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
      }
      if (question === 'goal') {
        // Le nom du bouton reste le libellé seul (l'icône ne s'entend pas)
        expect(screen.getByRole('button', { name: 'Trouver un emploi' })).toBe(list[0])
      }
      if (question !== 'source') {
        await user.click(list[0] as HTMLElement)
        await user.click(screen.getByRole('button', { name: 'Continuer' }))
      }
    }
  })

  test('icônes toutes différentes dans une même question', () => {
    for (const [question, choices] of Object.entries(ALL)) {
      const drawings = new Set<string>()
      for (const choice of choices) {
        const { container, unmount } = render(
          <OnboardingIcon question={question} choice={choice} />
        )
        drawings.add(container.innerHTML.replace(/data-testid="[^"]*"/, ''))
        unmount()
      }
      expect(drawings.size, question).toBe(choices.length)
    }
  })

  test('expérience : autant de barres pleines que de niveau', () => {
    const levels: Record<string, number> = { jamais: 0, un_peu: 1, bases: 2, regulier: 3 }
    for (const [choice, level] of Object.entries(levels)) {
      const { container, unmount } = render(
        <OnboardingIcon question="experience" choice={choice} />
      )
      expect(container.querySelectorAll('rect[data-filled="true"]'), choice).toHaveLength(level)
      expect(container.querySelectorAll('rect'), choice).toHaveLength(3)
      unmount()
    }
  })

  test('temps par jour : le secteur de l’horloge suit les minutes', () => {
    expect(clockSector(15)).toBe('M12 12V5.5A6.5 6.5 0 0 1 18.50 12.00z')
    expect(clockSector(30)).toBe('M12 12V5.5A6.5 6.5 0 0 1 12.00 18.50z')
    expect(clockSector(45)).toBe('M12 12V5.5A6.5 6.5 0 1 1 5.50 12.00z')
  })

  test('réponse inconnue (nouvelle valeur de l’API) : pas d’icône, pas d’erreur', () => {
    for (const [question, choice] of [
      ['goal', 'nouveau'],
      ['source', 'radio'],
      ['experience', 'expert'],
      ['dailyMinutes', 60],
      ['dailyMinutes', 0],
      ['dailyMinutes', '15'],
      ['autre_question', 'x'],
    ] as const) {
      const { container, unmount } = render(<OnboardingIcon question={question} choice={choice} />)
      expect(container.innerHTML, `${question} ${choice}`).toBe('')
      unmount()
    }
  })
})
