import { describe, expect, test } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routes } from '../router.tsx'
import { makeUser, renderRoutes } from '../test/render.tsx'
import { fakeApi } from '../test/fake_api.ts'
import { percentOf, shortDate, summarize, type AdminStats } from '../lib/admin_stats.ts'
import { activeEntry } from '../components/app_layout.tsx'

const admin = makeUser({ role: 'admin' })

function days(counts: number[]): AdminStats['signupsPerDay'] {
  const list = []
  for (let index = 0; index < counts.length; index++) {
    list.push({ date: `2026-12-${String(index + 1).padStart(2, '0')}`, count: counts[index] ?? 0 })
  }
  return list
}

function makeStats(overrides: Partial<AdminStats> = {}): AdminStats {
  return {
    users: { total: 40, newLast7Days: 5, newLast30Days: 12, onboardingCompleted: 30 },
    signupsPerDay: days([0, 2, 0, 4, 1]),
    signupsPerWeek: [
      { week: '2026-11-23', count: 3 },
      { week: '2026-11-30', count: 7 },
      { week: '2026-12-07', count: 2 },
    ],
    guests: { current: 6, startedLast30Days: 8, convertedLast30Days: 2, conversionRate: 25 },
    courses: [
      {
        slug: 'html',
        language: 'fr',
        title: 'HTML',
        enrollments: 25,
        averagePercent: 42,
        completed: 1,
      },
      {
        slug: 'css',
        language: 'fr',
        title: 'CSS',
        enrollments: 0,
        averagePercent: null,
        completed: 0,
      },
    ],
    dropOffs: {
      inactiveDays: 14,
      inactiveLearners: 3,
      steps: [
        { course: 'html', language: 'fr', type: 'lesson', title: 'Les balises', learners: 2 },
        { course: 'css', language: 'fr', type: 'exercise', title: 'Ma première page', learners: 1 },
      ],
    },
    failedQuizzes: [
      {
        course: 'html',
        language: 'fr',
        lesson: "C'est quoi HTML ?",
        attempts: 12,
        failedAttempts: 6,
        failureRate: 50,
      },
    ],
    missedQuestions: [
      {
        course: 'css',
        language: 'fr',
        lesson: 'Les sélecteurs',
        question: 'Quel sélecteur choisit tous les paragraphes ?',
        attempts: 1,
        wrong: 1,
        errorRate: 100,
      },
    ],
    rankingMinAttempts: 10,
    onboarding: {
      goal: { counts: { trouver_emploi: 3, curiosite: 1 }, notAnswered: 2 },
      experience: { counts: { jamais: 0, un_peu: 0 }, notAnswered: 5 },
      dailyMinutes: { counts: { '5': 1, '15': 3 }, notAnswered: 0 },
      source: { counts: { whatsapp: 2 }, notAnswered: 1 },
    },
    ...overrides,
  }
}

async function openStats(stats: AdminStats = makeStats()) {
  const api = fakeApi({ 'GET /admin/stats': { status: 200, body: { data: stats } } })
  const rendered = renderRoutes(routes, '/admin/stats', { user: admin })
  await screen.findByRole('heading', { level: 2, name: "Vue d'ensemble" })
  return { api, ...rendered }
}

function card(name: string) {
  return screen.getByRole('region', { name })
}

describe('stats admin : accès', () => {
  test('élève non admin : « Page introuvable », sans appel à l’API ni entrée Stats', async () => {
    const api = fakeApi({})
    renderRoutes(routes, '/admin/stats', { user: makeUser() })
    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument()
    expect(api.callsTo('GET /admin/stats')).toHaveLength(0)
    expect(screen.queryByRole('link', { name: 'Stats' })).not.toBeInTheDocument()
  })

  test('élève non admin : pas d’entrée Stats dans le menu de l’app', async () => {
    fakeApi({})
    renderRoutes(routes, '/profil', { user: makeUser() })
    const nav = await screen.findByRole('navigation', { name: 'Navigation principale' })
    expect(within(nav).getByRole('link', { name: 'Profil' })).toBeInTheDocument()
    expect(within(nav).queryByRole('link', { name: 'Stats' })).not.toBeInTheDocument()
  })

  test('admin : entrée Stats dans le menu, active sur la page', async () => {
    await openStats()
    const nav = screen.getByRole('navigation', { name: 'Navigation principale' })
    const link = within(nav).getByRole('link', { name: 'Stats' })
    expect(link).toHaveAttribute('href', '/admin/stats')
    expect(link).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Profil' })).not.toHaveAttribute('aria-current')
    expect(activeEntry('/admin/stats')).toBe('stats')
  })

  test('le serveur refuse (403, rôle retiré) : « Page introuvable »', async () => {
    fakeApi({ 'GET /admin/stats': { status: 403, body: { errors: [{ message: 'Non' }] } } })
    renderRoutes(routes, '/admin/stats', { user: admin })
    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument()
  })

  test('pas de réseau : « Réessayer » recharge', async () => {
    let calls = 0
    fakeApi({
      'GET /admin/stats': () => {
        calls++
        if (calls === 1) {
          return { status: 503 }
        }
        return { status: 200, body: { data: makeStats() } }
      },
    })
    renderRoutes(routes, '/admin/stats', { user: admin })
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('heading', { name: "Vue d'ensemble" })).toBeInTheDocument()
  })

  test('« Actualiser » redemande les chiffres', async () => {
    const { api } = await openStats()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Actualiser' }))
    await screen.findByRole('heading', { level: 2, name: "Vue d'ensemble" })
    expect(api.callsTo('GET /admin/stats')).toHaveLength(2)
  })
})

describe('stats admin : chiffres', () => {
  test('vue d’ensemble et invités', async () => {
    await openStats()
    const overview = card("Vue d'ensemble")
    expect(within(overview).getByText('40')).toBeInTheDocument()
    expect(within(overview).getByText('5')).toBeInTheDocument()
    expect(within(overview).getByText('12')).toBeInTheDocument()
    // 30 sur 40
    expect(within(overview).getByText('75 %')).toBeInTheDocument()

    const guests = card('Invités')
    expect(within(guests).getByText('6')).toBeInTheDocument()
    expect(within(guests).getByText('25 %')).toBeInTheDocument()
    expect(within(guests).getByText('Devenus élèves en 30 jours : 2 sur 8')).toBeInTheDocument()
  })

  test('inscriptions : 30 jours par défaut, puis 12 semaines', async () => {
    await openStats()
    const signups = card('Inscriptions')
    const chart = within(signups).getByRole('img')
    expect(chart).toHaveAccessibleName('Inscriptions par jour, du 1 déc. au 5 déc.')
    const bars = chart.querySelectorAll('rect')
    expect(bars).toHaveLength(5)
    // La plus haute touche le haut (60), un jour à 0 garde un trait de 1
    expect(bars[3]).toHaveAttribute('height', '60')
    expect(bars[3]).toHaveAttribute('y', '0')
    expect(bars[1]).toHaveAttribute('height', '30')
    expect(bars[0]).toHaveAttribute('height', '1')
    expect(within(signups).getByText('Total : 7')).toBeInTheDocument()
    expect(within(signups).getByText('Meilleur jour : 4 déc. (4)')).toBeInTheDocument()
    expect(within(signups).getByRole('button', { name: '30 jours' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )

    await userEvent.setup().click(within(signups).getByRole('button', { name: '12 semaines' }))
    expect(within(signups).getByRole('img')).toHaveAccessibleName(
      'Inscriptions par semaine, du 23 nov. au 7 déc.'
    )
    expect(within(signups).getByRole('img').querySelectorAll('rect')).toHaveLength(3)
    expect(within(signups).getByText('Total : 12')).toBeInTheDocument()
    expect(
      within(signups).getByText('Meilleure semaine : celle du 30 nov. (7)')
    ).toBeInTheDocument()
  })

  test('inscriptions : aucune sur la période', async () => {
    await openStats(makeStats({ signupsPerDay: days([0, 0, 0]) }))
    const signups = card('Inscriptions')
    expect(within(signups).getByText('Aucune inscription sur cette période.')).toBeInTheDocument()
    expect(within(signups).queryByText(/Total/)).not.toBeInTheDocument()
  })

  test('cours : inscrits, progression moyenne, terminés ; cours sans élève', async () => {
    await openStats()
    const courses = card('Cours')
    expect(within(courses).getByText('25 inscrits')).toBeInTheDocument()
    expect(within(courses).getByText('Progression moyenne : 42 %')).toBeInTheDocument()
    expect(within(courses).getByText('1 terminé')).toBeInTheDocument()
    expect(within(courses).getByText('0 inscrit')).toBeInTheDocument()
    expect(within(courses).getByText('Personne ne suit ce cours.')).toBeInTheDocument()
    expect(within(courses).getAllByText('fr')).toHaveLength(2)
  })

  test('abandons : élèves inactifs et étapes, avec le titre du cours', async () => {
    await openStats()
    const dropOffs = card("Où les élèves s'arrêtent")
    expect(
      within(dropOffs).getByText('3 élèves inactifs depuis 14 jours, sans avoir fini leur cours.')
    ).toBeInTheDocument()
    const items = within(dropOffs).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(within(items[0]!).getByText('Leçon · HTML')).toBeInTheDocument()
    expect(within(items[0]!).getByText('2 élèves')).toBeInTheDocument()
    expect(within(items[1]!).getByText('Exercice · CSS')).toBeInTheDocument()
    expect(within(items[1]!).getByText('1 élève')).toBeInTheDocument()
  })

  test('abandons : aucun', async () => {
    await openStats(makeStats({ dropOffs: { inactiveDays: 14, inactiveLearners: 0, steps: [] } }))
    expect(
      within(card("Où les élèves s'arrêtent")).getByText("Aucun abandon pour l'instant.")
    ).toBeInTheDocument()
  })

  test('QCM et questions : classement, sinon « Peu de données » avec le seuil', async () => {
    await openStats(makeStats({ missedQuestions: [], rankingMinAttempts: 12 }))
    const quizzes = card('QCM les plus ratés')
    expect(within(quizzes).getByText('50 % ratés')).toBeInTheDocument()
    expect(within(quizzes).getByText('12 essais')).toBeInTheDocument()
    expect(within(quizzes).getByText('HTML')).toBeInTheDocument()
    expect(within(quizzes).queryByText('Peu de données')).not.toBeInTheDocument()

    const questions = card('Questions les plus manquées')
    expect(within(questions).getByText('Peu de données')).toBeInTheDocument()
    expect(
      within(questions).getByText("Le classement commence à 12 essais : pas encore assez d'élèves.")
    ).toBeInTheDocument()
    expect(within(questions).queryByRole('listitem')).not.toBeInTheDocument()
  })

  test('question : coupée à 2 lignes, un tap l’affiche en entier', async () => {
    await openStats(makeStats({ failedQuizzes: [] }))
    expect(within(card('QCM les plus ratés')).getByText('Peu de données')).toBeInTheDocument()
    const questions = card('Questions les plus manquées')
    expect(within(questions).getByText("100 % d'erreurs")).toBeInTheDocument()
    expect(within(questions).getByText('1 essai')).toBeInTheDocument()
    expect(within(questions).getByText('Les sélecteurs · CSS')).toBeInTheDocument()
    const text = within(questions).getByRole('button', {
      name: 'Quel sélecteur choisit tous les paragraphes ?',
    })
    expect(text).toHaveAttribute('aria-expanded', 'false')
    expect(text).toHaveClass('line-clamp-2')
    await userEvent.setup().click(text)
    expect(text).toHaveAttribute('aria-expanded', 'true')
    expect(text).not.toHaveClass('line-clamp-2')
  })

  test('onboarding : % des réponses, libellés de l’onboarding, « Sans réponse » à part', async () => {
    await openStats()
    const onboarding = card('Onboarding')
    const goal = within(onboarding).getByText('Pourquoi veux-tu apprendre ?').parentElement!
    expect(within(goal).getByText('4 réponses · Sans réponse : 2')).toBeInTheDocument()
    expect(within(goal).getByText('Trouver un emploi')).toBeInTheDocument()
    expect(within(goal).getByText('75 %')).toBeInTheDocument()
    expect(within(goal).getByText('25 %')).toBeInTheDocument()

    const daily = within(onboarding).getByText('Combien de temps par jour ?').parentElement!
    expect(within(daily).getByText('5 min')).toBeInTheDocument()
    expect(within(daily).getByText('15 min')).toBeInTheDocument()

    // Personne n'a répondu : 0 %, pas de division par zéro
    const experience = within(onboarding).getByText('As-tu déjà écrit du code ?').parentElement!
    expect(within(experience).getByText('0 réponse · Sans réponse : 5')).toBeInTheDocument()
    expect(within(experience).getAllByText('0 %')).toHaveLength(2)
  })
})

describe('stats admin : calculs', () => {
  test('percentOf : arrondi, 0 sans total', () => {
    expect(percentOf(1, 3)).toBe(33)
    expect(percentOf(2, 3)).toBe(67)
    expect(percentOf(5, 0)).toBe(0)
  })

  test('summarize : total, meilleure barre (la plus récente si égalité), null si tout est à 0', () => {
    expect(
      summarize([
        { date: 'a', count: 2 },
        { date: 'b', count: 5 },
        { date: 'c', count: 5 },
        { date: 'd', count: 1 },
      ])
    ).toEqual({ total: 13, best: { date: 'c', count: 5 } })
    expect(summarize([{ date: 'a', count: 0 }])).toEqual({ total: 0, best: null })
  })

  test('shortDate : la date telle quelle, sans décalage de fuseau', () => {
    expect(shortDate('2026-12-01', 'fr')).toBe('1 déc.')
    expect(shortDate('2026-12-31', 'en')).toBe('Dec 31')
    // À l'ouest de UTC, minuit UTC est encore la veille : la date ne doit pas reculer
    const zone = process.env.TZ
    process.env.TZ = 'America/New_York'
    try {
      expect(shortDate('2026-12-01', 'fr')).toBe('1 déc.')
    } finally {
      process.env.TZ = zone
    }
  })
})
