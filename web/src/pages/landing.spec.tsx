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
import { Reveal } from '../components/landing/reveal.tsx'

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
  'Écris du vrai code',
  'Même sans connexion',
  'Garde le rythme',
  'Gratuit pour commencer',
]

/** Accueil d'un visiteur, sections du bas chargées. */
async function openHome() {
  const result = renderRoutes(routes, '/', { user: null })
  await screen.findByTestId('feature-free')
  return result
}

describe('accueil v3 : haut de page', () => {
  test('titre, trois boutons, langue, « Commencer » dans l’en-tête', async () => {
    fakeApi({})
    await openHome()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Apprends à coder, pas à pas, même avec un petit forfait.'
    )
    expect(screen.getByRole('button', { name: 'Continuer' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: "J'ai déjà un compte" })).toHaveAttribute(
      'href',
      '/connexion'
    )
    expect(screen.getByRole('link', { name: 'Créer un compte' })).toHaveAttribute(
      'href',
      '/inscription'
    )
    expect(
      within(screen.getByRole('banner')).getByRole('button', { name: 'Commencer' })
    ).toBeVisible()
    // Le dessin du haut : décoratif
    const art = screen.getAllByTestId('landing-art')[0]
    expect(art?.getAttribute('aria-hidden')).toBe('true')
  })

  test('bande des cours : HTML, CSS, JavaScript vers le catalogue, sans « Bientôt »', async () => {
    fakeApi({})
    await openHome()
    const strip = screen.getByRole('navigation', { name: 'Les cours' })
    for (const name of ['HTML', 'CSS', 'JavaScript']) {
      expect(within(strip).getByRole('link', { name })).toHaveAttribute('href', '/cours')
    }
    expect(document.body.textContent).not.toMatch(/Bientôt/)
  })

  test('« Commencer » de l’en-tête crée un invité ; son erreur s’affiche sous « Continuer »', async () => {
    const api = fakeApi({
      'POST /guests': {
        status: 429,
        body: apiErrors({ code: 'E_TOO_MANY_REQUESTS', message: 'Trop de tentatives.' }),
      },
    })
    await openHome()
    await userEvent
      .setup()
      .click(within(screen.getByRole('banner')).getByRole('button', { name: 'Commencer' }))
    expect(await screen.findByText('Trop de tentatives.')).toBeInTheDocument()
    expect(screen.getAllByText('Trop de tentatives.')).toHaveLength(1)
    expect(api.callsTo('POST /guests')).toHaveLength(1)
    // Juste après « Continuer », pas dans la bande de fin
    const final = screen.getByRole('region', { name: 'Apprends à coder avec Yekola' })
    expect(within(final).queryByText('Trop de tentatives.')).toBeNull()
  })
})

describe('accueil v3 : sections', () => {
  test('6 sections dessin + texte dans l’ordre, puis l’app, puis la bande de fin', async () => {
    fakeApi({})
    await openHome()
    const titles = []
    for (const heading of screen.getAllByRole('heading', { level: 2 })) {
      titles.push(heading.textContent)
    }
    expect(titles).toEqual([...FEATURE_TITLES_FR, "Installe l'app", 'Apprends à coder avec Yekola'])
    const drawings = new Set<string>()
    for (const id of ['short', 'feedback', 'editor', 'offline', 'streak', 'free', 'install']) {
      const section = screen.getByTestId(`feature-${id}`)
      const svg = within(section).getByTestId('landing-art')
      expect(svg.getAttribute('aria-hidden'), id).toBe('true')
      drawings.add(svg.innerHTML)
    }
    // Un dessin différent par section
    expect(drawings.size).toBe(7)
  })

  test('honnête : hors ligne, le QCM et la vérification attendent internet ; gratuit « pour commencer » seulement', async () => {
    fakeApi({})
    await openHome()
    expect(screen.getByTestId('feature-offline')).toHaveTextContent(
      "Les QCM et la vérification attendent le retour d'internet."
    )
    expect(screen.getByTestId('feature-free')).toHaveTextContent('deux leçons sans compte')
    expect(screen.getByTestId('feature-streak')).toHaveTextContent('7, 14 ou 30 jours')
    expect(document.body.textContent).not.toMatch(/toujours|à vie/i)
  })

  test('en anglais : les mêmes sections, traduites', async () => {
    fakeApi({})
    await openHome()
    await userEvent
      .setup()
      .click(screen.getAllByRole('button', { name: 'English' })[0] as HTMLElement)
    expect(await screen.findByRole('heading', { name: 'Short lessons' })).toBeInTheDocument()
    for (const name of [
      'Corrected right away',
      'Write real code',
      'Even offline',
      'Keep your rhythm',
      'Free to start',
      'Install the app',
      'Learn to code with Yekola',
    ]) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument()
    }
    expect(screen.getByRole('button', { name: 'Start now' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute(
      'href',
      '/confidentialite'
    )
  })
})

describe('accueil v3 : « Installe l’app »', () => {
  test('le navigateur sait installer : bouton « Installer l’app »', async () => {
    fakeApi({})
    await openHome()
    announceInstall()
    expect(
      within(screen.getByTestId('feature-install')).getByRole('button', { name: "Installer l'app" })
    ).toBeInTheDocument()
  })

  test('iPhone : l’explication « Partager »', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15'
    )
    fakeApi({})
    await openHome()
    expect(screen.getByTestId('feature-install')).toHaveTextContent('touche Partager')
    vi.restoreAllMocks()
  })

  test('ordinateur sans installation possible : « ouvre Yekola sur ton téléphone »', async () => {
    fakeApi({})
    await openHome()
    const section = screen.getByTestId('feature-install')
    expect(section).toHaveTextContent("Ouvre Yekola sur ton téléphone pour l'installer.")
    expect(within(section).queryByRole('button')).toBeNull()
  })

  test('déjà ouverte en app : la section disparaît', async () => {
    setMedia('(display-mode: standalone)', true)
    fakeApi({})
    await openHome()
    expect(screen.queryByTestId('feature-install')).toBeNull()
  })
})

describe('accueil v3 : bande de fin', () => {
  test('« Commencer maintenant » crée un invité, comme « Continuer »', async () => {
    const api = fakeApi({
      'POST /guests': {
        status: 201,
        body: { data: makeGuest({ onboardingCompletedAt: null }) },
      },
      'GET /onboarding': { status: 200, body: { data: { choices: {} } } },
    })
    const { router } = await openHome()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Commencer maintenant' }))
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
    await openHome()
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Commencer maintenant' }))
    const final = screen.getByRole('region', { name: 'Apprends à coder avec Yekola' })
    expect(await within(final).findByText('Trop de tentatives.')).toBeInTheDocument()
    expect(screen.getAllByText('Trop de tentatives.')).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Continuer' }))
    await waitFor(() => expect(within(final).queryByText('Trop de tentatives.')).toBeNull())
    expect(screen.getAllByText('Trop de tentatives.')).toHaveLength(1)
  })

  test('bas de page : cours, Confidentialité, Conditions ; Contact caché sans adresse', async () => {
    vi.stubEnv('VITE_CONTACT_EMAIL', '')
    fakeApi({})
    await openHome()
    const footer = screen.getByRole('navigation', { name: 'Informations' })
    expect(within(footer).getByRole('link', { name: 'Les cours' })).toHaveAttribute(
      'href',
      '/cours'
    )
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

  test('Contact : lien email avec VITE_CONTACT_EMAIL', async () => {
    vi.stubEnv('VITE_CONTACT_EMAIL', 'bonjour@exemple.org')
    fakeApi({})
    await openHome()
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute(
      'href',
      'mailto:bonjour@exemple.org'
    )
  })

  test('langue du site dans le bas de page : change toute la page', async () => {
    fakeApi({})
    await openHome()
    const footer = screen.getByRole('navigation', { name: 'Informations' })
    expect(within(footer).getByRole('button', { name: 'Français' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    await userEvent.setup().click(within(footer).getByRole('button', { name: 'English' }))
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      'Learn to code, step by step, even on a small data plan.'
    )
    expect(
      within(screen.getByRole('navigation', { name: 'Information' })).getByRole('button', {
        name: 'English',
      })
    ).toHaveAttribute('aria-pressed', 'true')
  })

  test('adresse de contact : seulement une adresse valable', () => {
    expect(contactEmail(' bonjour@exemple.org ')).toBe('bonjour@exemple.org')
    for (const value of [undefined, '', 'bonjour', 'a@b', 'a b@c.d', '@exemple.org', 42]) {
      expect(contactEmail(value), String(value)).toBeNull()
    }
  })
})

describe('accueil v3 : arrivée au défilement (Reveal)', () => {
  /** Faux IntersectionObserver : le test décide quand le bloc entre à l'écran. */
  function stubObserver() {
    const callbacks: ((entries: { isIntersecting: boolean }[]) => void)[] = []
    const disconnect = vi.fn()
    class FakeObserver {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        callbacks.push(callback)
      }
      observe() {}
      disconnect() {
        disconnect()
      }
    }
    vi.stubGlobal('IntersectionObserver', FakeObserver)
    return {
      enter(isIntersecting: boolean) {
        act(() => {
          for (const callback of callbacks) {
            callback([{ isIntersecting }])
          }
        })
      },
      disconnect,
    }
  }

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('caché jusqu’à l’entrée à l’écran, puis montré une fois pour toutes', () => {
    const observer = stubObserver()
    render(
      <Reveal from="left">
        <p>Bloc</p>
      </Reveal>
    )
    const block = screen.getByText('Bloc').parentElement as HTMLElement
    expect(block).toHaveAttribute('data-reveal', 'left')
    expect(block).toHaveAttribute('data-shown', 'false')
    observer.enter(false)
    expect(block).toHaveAttribute('data-shown', 'false')
    observer.enter(true)
    expect(block).toHaveAttribute('data-shown', 'true')
    expect(observer.disconnect).toHaveBeenCalled()
  })

  test('moins de mouvement (téléphone ou profil) : montré tout de suite', () => {
    stubObserver()
    setMedia('(prefers-reduced-motion: reduce)', true)
    const { unmount } = render(
      <Reveal>
        <p>Bloc</p>
      </Reveal>
    )
    expect(screen.getByText('Bloc').parentElement).toHaveAttribute('data-shown', 'true')
    unmount()
    setMedia('(prefers-reduced-motion: reduce)', false)
    localStorage.setItem('yekola-effets', 'reduced')
    render(
      <Reveal>
        <p>Bloc 2</p>
      </Reveal>
    )
    expect(screen.getByText('Bloc 2').parentElement).toHaveAttribute('data-shown', 'true')
  })

  test('navigateur sans IntersectionObserver : montré tout de suite', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    render(
      <Reveal>
        <p>Bloc</p>
      </Reveal>
    )
    expect(screen.getByText('Bloc').parentElement).toHaveAttribute('data-shown', 'true')
  })
})

describe('pages Confidentialité et Conditions', () => {
  test('Confidentialité : les données gardées et tous les services', async () => {
    fakeApi({})
    renderRoutes(routes, '/confidentialite', { user: null })
    expect(await screen.findByRole('heading', { level: 1, name: 'Confidentialité' })).toBeVisible()
    expect(screen.getByText(/Mise à jour : 17 décembre 2026/)).toBeInTheDocument()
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
      'jamais le contenu de tes requêtes',
      'avatar',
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
