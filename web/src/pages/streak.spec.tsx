import { describe, expect, test, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routes } from '../router.tsx'
import { makeGuest, makeUser, renderRoutes } from '../test/render.tsx'
import { apiErrors, fakeApi } from '../test/fake_api.ts'
import { makeSummary } from '../test/courses.ts'
import { setMedia } from '../test/media.ts'
import { WIDE_QUERY } from '../lib/use_media.ts'
import { withRewards } from '../lib/rewards.ts'
import { plural } from '../lib/plural.ts'
import { deviceTimezone } from '../lib/timezone.ts'
import { EndScreen } from '../components/lesson/end_screen.tsx'
import type { QuizResult, Rewards, Streak, User } from '../lib/types.ts'

function streak(overrides: Partial<Streak> = {}): Streak {
  return { count: 3, best: 5, goal: null, doneToday: false, ...overrides }
}

function student(overrides: Partial<User> = {}) {
  return makeUser({ xp: 120, streak: streak(), ...overrides })
}

/** « Mon cours » sur grand écran : la carte « Ma série » est dans le panneau. */
async function panelFor(user: User) {
  setMedia(WIDE_QUERY, true)
  fakeApi({ 'GET /courses': { status: 200, body: { data: [makeSummary()] } } })
  renderRoutes(routes, '/apprendre', { user })
  await screen.findByRole('heading', { level: 1 })
  return screen.getByRole('complementary')
}

describe('série : calculs du front', () => {
  test('withRewards : XP et série du serveur, journée faite', () => {
    const before = student({ xp: 10, streak: streak({ count: 2, doneToday: false }) })
    const rewards: Rewards = {
      xpGained: 15,
      xpTotal: 25,
      streak: { count: 3, best: 6, goal: 7, extended: true, goalReached: false },
    }
    const after = withRewards(before, rewards)
    expect(after.xp).toBe(25)
    expect(after.streak).toEqual({ count: 3, best: 6, goal: 7, doneToday: true })
    // Le reste du compte ne change pas
    expect(after.email).toBe(before.email)
    expect(before.xp).toBe(10)
  })

  test('pluriel : 0 et 1 au singulier en français, seul 1 en anglais', () => {
    expect(plural('fr', 0)).toBe('one')
    expect(plural('fr', 1)).toBe('one')
    expect(plural('fr', 2)).toBe('other')
    expect(plural('en', 0)).toBe('other')
    expect(plural('en', 1)).toBe('one')
    expect(plural('en', 7)).toBe('other')
  })

  test('fuseau de l’appareil : celui du navigateur, sinon rien', () => {
    expect(deviceTimezone()).toBe('Africa/Kinshasa')
    const spy = vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(() => {
      throw new Error('pas de Intl')
    })
    expect(deviceTimezone()).toBeUndefined()
    spy.mockImplementation(
      () => ({ resolvedOptions: () => ({ timeZone: '' }) }) as unknown as Intl.DateTimeFormat
    )
    expect(deviceTimezone()).toBeUndefined()
    spy.mockRestore()
  })
})

describe('carte « Ma série » (panneau de droite)', () => {
  test('série en cours, pas encore faite aujourd’hui : la garder', async () => {
    const panel = await panelFor(student())
    const card = within(panel).getByRole('region', { name: 'Ma série' })
    expect(within(card).getByText('3 jours de suite')).toBeInTheDocument()
    expect(
      within(card).getByText("Réussis une leçon aujourd'hui pour garder ta série.")
    ).toBeInTheDocument()
    expect(within(card).getByText('120 XP')).toBeInTheDocument()
    expect(
      within(card).getByRole('link', { name: 'Choisir un objectif de série' })
    ).toHaveAttribute('href', '/profil#objectif')
  })

  test('journée faite, et 1 jour au singulier', async () => {
    const panel = await panelFor(student({ streak: streak({ count: 1, doneToday: true }) }))
    expect(within(panel).getByText('1 jour de suite')).toBeInTheDocument()
    expect(within(panel).getByText('Journée faite, reviens demain !')).toBeInTheDocument()
  })

  test('pas de série : la démarrer', async () => {
    const panel = await panelFor(student({ streak: streak({ count: 0 }) }))
    expect(within(panel).getByText('0 jour de suite')).toBeInTheDocument()
    expect(within(panel).getByText('Réussis une leçon pour démarrer ta série.')).toBeInTheDocument()
  })

  test('objectif en cours : jauge (jours faits sur l’objectif)', async () => {
    const panel = await panelFor(student({ streak: streak({ count: 3, goal: 7 }) }))
    const bar = within(panel).getByRole('progressbar', { name: 'Objectif : 3 sur 7 jours' })
    expect(bar).toHaveAttribute('aria-valuenow', '3')
    expect(bar).toHaveAttribute('aria-valuemax', '7')
    expect(within(panel).queryByRole('link', { name: 'Choisir un objectif de série' })).toBeNull()
  })

  test('objectif atteint pile (7 sur 7) : bravo, plus de jauge', async () => {
    const panel = await panelFor(student({ streak: streak({ count: 7, goal: 7 }) }))
    expect(within(panel).getByText('Objectif de 7 jours atteint !')).toBeInTheDocument()
    expect(within(panel).queryByRole('progressbar', { name: /Objectif/ })).toBeNull()
  })

  test('6 sur 7 : encore la jauge', async () => {
    const panel = await panelFor(student({ streak: streak({ count: 6, goal: 7 }) }))
    expect(
      within(panel).getByRole('progressbar', { name: 'Objectif : 6 sur 7 jours' })
    ).toBeInTheDocument()
    expect(within(panel).queryByText(/atteint/)).toBeNull()
  })

  test('objectif atteint (ou dépassé) : bravo, et en choisir un nouveau', async () => {
    const panel = await panelFor(student({ streak: streak({ count: 9, goal: 7 }) }))
    expect(within(panel).getByText('Objectif de 7 jours atteint !')).toBeInTheDocument()
    expect(within(panel).getByRole('link', { name: 'Choisir un nouvel objectif' })).toHaveAttribute(
      'href',
      '/profil#objectif'
    )
    expect(within(panel).queryByRole('progressbar', { name: /Objectif/ })).toBeNull()
  })

  test('invité : ni carte de série, ni XP', async () => {
    const panel = await panelFor(makeGuest())
    expect(within(panel).queryByRole('region', { name: 'Ma série' })).toBeNull()
    expect(within(panel).queryByText(/XP/)).toBeNull()
  })
})

describe('ligne « série » en haut de page (téléphone)', () => {
  test('« Mon cours » : série et XP, vers le profil', async () => {
    fakeApi({ 'GET /courses': { status: 200, body: { data: [makeSummary()] } } })
    renderRoutes(routes, '/apprendre', { user: student() })
    const chip = await screen.findByRole('link', {
      name: 'Ma série : 3 jours, 120 XP. Voir mon profil',
    })
    expect(chip).toHaveAttribute('href', '/profil')
    expect(chip).toHaveTextContent('3 jours · 120 XP')
  })

  test('invité : pas de ligne « série »', async () => {
    fakeApi({ 'GET /courses': { status: 200, body: { data: [makeSummary()] } } })
    renderRoutes(routes, '/apprendre', { user: makeGuest() })
    await screen.findByRole('heading', { name: 'Bonjour !' })
    expect(screen.queryByRole('link', { name: /Ma série/ })).toBeNull()
  })
})

describe('profil : série, XP et objectif', () => {
  function profileApi(extra: Parameters<typeof fakeApi>[0] = {}) {
    return fakeApi({ 'GET /courses': { status: 200, body: { data: [] } }, ...extra })
  }

  test('série, record et XP ; pas de carte ni de ligne « série » en double', async () => {
    profileApi()
    renderRoutes(routes, '/profil', { user: student() })
    const section = await screen.findByRole('heading', { name: 'Série et XP' })
    const stats = section.parentElement as HTMLElement
    expect(within(stats).getByText('Série en cours').nextSibling).toHaveTextContent('3 jours')
    expect(within(stats).getByText('Meilleure série').nextSibling).toHaveTextContent('5 jours')
    expect(within(stats).getByText('XP gagnés').nextSibling).toHaveTextContent('120 XP')
    expect(screen.queryByRole('link', { name: /Ma série/ })).toBeNull()
    expect(screen.queryByRole('region', { name: 'Ma série' })).toBeNull()
  })

  test('grand écran : pas de carte « Ma série » dans le panneau du profil', async () => {
    setMedia(WIDE_QUERY, true)
    profileApi()
    renderRoutes(routes, '/profil', { user: student() })
    await screen.findByRole('heading', { name: 'Série et XP' })
    expect(within(screen.getByRole('complementary')).queryByText(/de suite/)).toBeNull()
  })

  test('choisir 14 jours : envoyé à l’API, bouton choisi, message', async () => {
    const api = profileApi({
      'PUT /account/profile': {
        status: 200,
        body: { data: student({ streak: streak({ goal: 14 }) }) },
      },
    })
    renderRoutes(routes, '/profil', { user: student() })
    const user = userEvent.setup()
    const group = await screen.findByRole('group', { name: 'Objectif de série' })
    const buttons = within(group).getAllByRole('button')
    expect(buttons.map((button) => button.textContent)).toEqual([
      'Aucun',
      '7 jours',
      '14 jours',
      '30 jours',
    ])
    expect(within(group).getByRole('button', { name: 'Aucun' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )

    await user.click(within(group).getByRole('button', { name: '14 jours' }))
    expect(await screen.findByText('Objectif enregistré.')).toBeInTheDocument()
    expect(api.callsTo('PUT /account/profile')[0]?.body).toEqual({ streakGoal: 14 })
    expect(within(group).getByRole('button', { name: '14 jours' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    expect(within(group).getByRole('button', { name: 'Aucun' })).toHaveAttribute(
      'aria-pressed',
      'false'
    )
  })

  test('« Aucun » : objectif retiré (null)', async () => {
    const api = profileApi({
      'PUT /account/profile': { status: 200, body: { data: student() } },
    })
    renderRoutes(routes, '/profil', { user: student({ streak: streak({ goal: 7 }) }) })
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Aucun' }))
    await waitFor(() => expect(api.callsTo('PUT /account/profile')).toHaveLength(1))
    expect(api.callsTo('PUT /account/profile')[0]?.body).toEqual({ streakGoal: null })
  })

  test('erreur de l’API : message, objectif inchangé', async () => {
    profileApi({
      'PUT /account/profile': {
        status: 500,
        body: apiErrors({ code: 'E_UNKNOWN', message: 'Oups' }),
      },
    })
    renderRoutes(routes, '/profil', { user: student() })
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: '30 jours' }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.queryByText('Objectif enregistré.')).toBeNull()
    expect(screen.getByRole('button', { name: 'Aucun' })).toHaveAttribute('aria-pressed', 'true')
  })

  test('arrivée par « Choisir un objectif » : la page descend jusqu’au choix', async () => {
    const scroll = vi.fn()
    Element.prototype.scrollIntoView = scroll
    profileApi()
    renderRoutes(routes, '/profil#objectif', { user: student() })
    await screen.findByRole('group', { name: 'Objectif de série' })
    await waitFor(() => expect(scroll).toHaveBeenCalledTimes(1))
    expect(scroll.mock.contexts[0]).toBe(document.getElementById('objectif'))
  })

  test('sans l’ancre : la page ne descend pas', async () => {
    const scroll = vi.fn()
    Element.prototype.scrollIntoView = scroll
    profileApi()
    renderRoutes(routes, '/profil', { user: student() })
    await screen.findByRole('group', { name: 'Objectif de série' })
    expect(scroll).not.toHaveBeenCalled()
  })

  test('invité : pas de section série ni d’objectif', async () => {
    profileApi()
    renderRoutes(routes, '/profil', { user: makeGuest() })
    await screen.findByRole('heading', { name: 'Mes cours' })
    expect(screen.queryByRole('heading', { name: 'Série et XP' })).toBeNull()
  })
})

describe('écran de fin : récompenses', () => {
  function result(rewards: Rewards | null, overrides: Partial<QuizResult> = {}): QuizResult {
    return {
      passed: true,
      score: 100,
      passScore: 80,
      correctCount: 5,
      total: 5,
      results: [],
      progress: { attempts: 1, bestScore: 100, completedAt: null },
      next: null,
      courseCompleted: false,
      unlocked: null,
      rewards,
      ...overrides,
    }
  }

  function rewards(overrides: Partial<Rewards['streak']> = {}, xpGained = 15): Rewards {
    return {
      xpGained,
      xpTotal: 40,
      streak: { count: 4, best: 4, goal: null, extended: true, goalReached: false, ...overrides },
    }
  }

  function show(value: QuizResult) {
    renderRoutes(
      [
        {
          path: '/fin',
          element: (
            <EndScreen
              result={value}
              courseSlug="html"
              questions={[]}
              firstAnswers={{}}
              retrying={false}
              onRetry={() => {}}
              onReread={() => {}}
            />
          ),
        },
      ],
      '/fin',
      { user: makeUser() }
    )
  }

  test('XP gagnés et série qui avance', () => {
    show(result(rewards()))
    const block = screen.getByTestId('rewards')
    expect(within(block).getByText('Tu gagnes 15 XP.')).toBeInTheDocument()
    expect(within(block).getByText('Série : 4 jours de suite !')).toBeInTheDocument()
    expect(block.querySelector('.streak-pop')).not.toBeNull()
  })

  test('journée déjà faite : série rappelée, sans animation', () => {
    show(result(rewards({ extended: false, count: 1 })))
    const block = screen.getByTestId('rewards')
    expect(within(block).getByText('Série : 1 jour, journée déjà faite')).toBeInTheDocument()
    expect(block.querySelector('.streak-pop')).toBeNull()
  })

  test('révision déjà comptée : pas de XP en plus', () => {
    show(result(rewards({ extended: false }, 0)))
    expect(screen.getByTestId('xp-gained')).toHaveTextContent(
      "Révision déjà comptée aujourd'hui : pas de XP en plus."
    )
    expect(screen.queryByText(/Tu gagnes/)).toBeNull()
  })

  test('objectif atteint : bravo et nouvel objectif', () => {
    show(result(rewards({ count: 7, goal: 7, goalReached: true })))
    expect(
      screen.getByRole('heading', { name: 'Objectif atteint : 7 jours de suite !' })
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Choisir un nouvel objectif' })).toHaveAttribute(
      'href',
      '/profil#objectif'
    )
  })

  test('objectif pas atteint ce jour-ci : pas de bravo', () => {
    show(result(rewards({ count: 8, goal: 7, goalReached: false })))
    expect(screen.queryByRole('heading', { name: /Objectif atteint/ })).toBeNull()
  })

  test('QCM raté ou pas de récompenses (invité) : rien', () => {
    show(result(rewards(), { passed: false, score: 40 }))
    expect(screen.queryByTestId('rewards')).toBeNull()
  })

  test('réussi sans récompenses (invité) : rien', () => {
    show(result(null))
    expect(screen.queryByTestId('rewards')).toBeNull()
  })
})
