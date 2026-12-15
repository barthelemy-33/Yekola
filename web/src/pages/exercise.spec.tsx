import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EditorView } from '@codemirror/view'
import { routes } from '../router.tsx'
import { makeGuest, makeUser, renderRoutes } from '../test/render.tsx'
import { apiErrors, fakeApi } from '../test/fake_api.ts'
import { setMedia } from '../test/media.ts'
import { resetSounds } from '../lib/sounds.ts'
import { PREVIEW_TIME_LIMIT_MS } from '../lib/preview.ts'
import type { Exercise, ExerciseResult } from '../lib/exercises.ts'
import type { User } from '../lib/types.ts'
import { WIDE_QUERY } from '../lib/use_media.ts'
import { makePlan } from '../test/courses.ts'

beforeAll(() => {
  const empty = () => ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] })
  Range.prototype.getClientRects = empty as unknown as () => DOMRectList
  Range.prototype.getBoundingClientRect = () => new DOMRect()
})

beforeEach(() => {
  resetSounds()
})

afterEach(() => {
  vi.useRealTimers()
})

const TWO_COLUMNS = '(min-width: 1024px)'

function makeExercise(overrides: Partial<Exercise> = {}): Exercise {
  return {
    id: 9,
    title: 'Ta première page',
    instructions: 'Écris un titre **Bonjour Yekola** et un paragraphe.',
    language: 'html',
    starterCode: '<!-- Ton code ici -->\n',
    previewHtml: null,
    passScore: 70,
    checklist: [
      { label: 'Un titre `<h1>` contient « Bonjour Yekola »' },
      { label: 'Un paragraphe `<p>` existe' },
    ],
    course: { slug: 'html', title: 'HTML' },
    level: { difficulty: 'debutant', title: 'Débutant', validated: false, validationMethod: null },
    progress: null,
    ...overrides,
  }
}

function makeResult(overrides: Partial<ExerciseResult> = {}): ExerciseResult {
  return {
    passed: false,
    score: 50,
    passScore: 70,
    passedCount: 1,
    total: 2,
    results: [
      { label: 'Un titre `<h1>` contient « Bonjour Yekola »', passed: true },
      {
        label: 'Un paragraphe `<p>` existe',
        passed: false,
        hint: 'Revois la leçon « Les paragraphes ».',
      },
    ],
    error: null,
    progress: { attempts: 1, bestScore: 50, completedAt: null },
    level: { validated: false, validationMethod: null },
    next: null,
    courseCompleted: false,
    levelUnlocked: null,
    rewards: null,
    ...overrides,
  }
}

const PASSED_WITH_SKIP = makeResult({
  passed: true,
  score: 100,
  passedCount: 2,
  results: [
    { label: 'Un titre `<h1>` contient « Bonjour Yekola »', passed: true },
    { label: 'Un paragraphe `<p>` existe', passed: true },
  ],
  progress: { attempts: 2, bestScore: 100, completedAt: '2026-12-13T10:00:00.000Z' },
  level: { validated: true, validationMethod: 'saute_par_test' },
  next: { type: 'lesson', id: 31, title: 'Rappel' },
  levelUnlocked: { difficulty: 'intermediaire', title: 'Intermédiaire' },
  rewards: {
    xpGained: 30,
    xpTotal: 130,
    streak: { count: 3, best: 5, goal: null, extended: true, goalReached: false },
  },
})

async function openExercise(
  exercise: Exercise = makeExercise(),
  user: User = makeUser(),
  extra: Parameters<typeof fakeApi>[0] = {}
) {
  const api = fakeApi({ 'GET /exercises/9': { status: 200, body: { data: exercise } }, ...extra })
  const rendered = renderRoutes(routes, '/exercices/9', { user })
  await screen.findByRole('heading', { name: exercise.title })
  const content = await screen.findByRole('textbox', { name: /^Ton code/ })
  const view = EditorView.findFromDOM(content)
  if (!view) {
    throw new Error('Éditeur introuvable')
  }
  return { api, view, ...rendered }
}

function type(view: EditorView, code: string) {
  act(() => {
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: code },
      userEvent: 'input.type',
    })
  })
}

describe('exercice : ouverture', () => {
  test('consigne, ce qui sera vérifié, code de départ ; aucune solution', async () => {
    const { view } = await openExercise()
    const instructions = screen.getByTestId('instructions')
    expect(within(instructions).getByText('Bonjour Yekola')).toBeInTheDocument()
    expect(
      within(instructions).getByText(/Ce qui sera vérifié \(il faut 70 %\)/)
    ).toBeInTheDocument()
    expect(within(instructions).getAllByRole('listitem')).toHaveLength(2)
    expect(view.state.doc.toString()).toBe('<!-- Ton code ici -->\n')
    expect(screen.getByText('Exercice de fin de niveau · Débutant')).toBeInTheDocument()
  })

  test('code à l’ouverture : le brouillon, sinon le dernier code envoyé, sinon le départ', async () => {
    const withLast = makeExercise({
      progress: { attempts: 1, bestScore: 50, completedAt: null, lastCode: '<h1>Envoyé</h1>' },
    })
    const first = await openExercise(withLast)
    expect(first.view.state.doc.toString()).toBe('<h1>Envoyé</h1>')
    first.unmount()

    localStorage.setItem('yekola.exercise.draft.1.9', '<h1>Brouillon</h1>')
    const second = await openExercise(withLast)
    expect(second.view.state.doc.toString()).toBe('<h1>Brouillon</h1>')
  })

  test('le brouillon est gardé pendant l’écriture, par élève et par exercice', async () => {
    const { view } = await openExercise()
    type(view, '<h1>Bonjour</h1>')
    await waitFor(() =>
      expect(localStorage.getItem('yekola.exercise.draft.1.9')).toBe('<h1>Bonjour</h1>')
    )
  })

  test('« Recommencer » remet le code de départ', async () => {
    const { view } = await openExercise()
    type(view, '<h1>Oups</h1>')
    fireEvent.click(screen.getByRole('button', { name: 'Recommencer (code de départ)' }))
    expect(view.state.doc.toString()).toBe('<!-- Ton code ici -->\n')
  })
})

describe('exercice : correction par le serveur', () => {
  test('raté : score, ✓/✗, indice de la vérification ratée, « Réessayer » garde le code', async () => {
    let sent: unknown = null
    const { view } = await openExercise(makeExercise(), makeUser(), {
      'POST /exercises/9/submit': (call) => {
        sent = call.body
        return { status: 200, body: { data: makeResult() } }
      },
    })
    type(view, '<h1>Bonjour Yekola</h1>')
    fireEvent.click(screen.getByRole('button', { name: 'Vérifier' }))

    const result = await screen.findByTestId('exercise-result')
    expect(sent).toEqual({ code: '<h1>Bonjour Yekola</h1>' })
    expect(
      within(result).getByRole('heading', { name: /Presque ! Il faut 70 %/ })
    ).toBeInTheDocument()
    expect(within(result).getByText('1 sur 2 vérifications')).toBeInTheDocument()
    expect(within(result).getByText(/^réussi :/)).toBeInTheDocument()
    expect(within(result).getByText(/^raté :/)).toBeInTheDocument()
    expect(within(result).getByText('Revois la leçon « Les paragraphes ».')).toBeInTheDocument()
    expect(within(result).getByRole('link', { name: 'Revoir les leçons' })).toHaveAttribute(
      'href',
      '/cours/html'
    )
    expect(within(result).queryByTestId('rewards')).toBeNull()

    fireEvent.click(within(result).getByRole('button', { name: 'Réessayer' }))
    expect(screen.queryByTestId('exercise-result')).toBeNull()
    expect(view.state.doc.toString()).toBe('<h1>Bonjour Yekola</h1>')
  })

  test('hors ligne : « Vérifier » ne note rien, message clair, le code est gardé', async () => {
    const { view } = await openExercise(makeExercise(), makeUser(), {
      'POST /exercises/9/submit': () => {
        throw new TypeError('Failed to fetch')
      },
    })
    type(view, '<h1>Bonjour Yekola</h1>')
    fireEvent.click(screen.getByRole('button', { name: 'Vérifier' }))
    expect(
      await screen.findByText(
        "Tu es hors ligne : la vérification a besoin d'internet. Ton code est gardé sur ce téléphone."
      )
    ).toBeInTheDocument()
    expect(screen.queryByTestId('exercise-result')).toBeNull()
    expect(view.state.doc.toString()).toBe('<h1>Bonjour Yekola</h1>')
  })

  test('erreur du code JS affichée telle que le serveur la donne', async () => {
    const { view } = await openExercise(
      makeExercise({ language: 'js', starterCode: '' }),
      makeUser(),
      {
        'POST /exercises/9/submit': {
          status: 200,
          body: {
            data: makeResult({
              score: 0,
              passedCount: 0,
              error: { type: 'runtime', message: 'ReferenceError: total is not defined' },
            }),
          },
        },
      }
    )
    type(view, 'console.log(total)')
    fireEvent.click(screen.getByRole('button', { name: 'Vérifier' }))
    const alert = await screen.findByText('ReferenceError: total is not defined')
    expect(alert.closest('[role="alert"]')).toHaveTextContent('Erreur dans ton code')
  })

  test('réussi en sautant le niveau : XP, série, niveau débloqué, étape suivante', async () => {
    const { view } = await openExercise(makeExercise(), makeUser({ xp: 100 }), {
      'POST /exercises/9/submit': { status: 200, body: { data: PASSED_WITH_SKIP } },
      'GET /courses/html': { status: 200, body: { data: makePlan() } },
    })
    type(view, '<h1>Bonjour Yekola</h1><p>Salut</p>')
    fireEvent.click(screen.getByRole('button', { name: 'Vérifier' }))

    const result = await screen.findByTestId('exercise-result')
    expect(within(result).getByRole('heading', { name: 'Exercice réussi !' })).toBeInTheDocument()
    expect(within(result).getByText('Tu as sauté le niveau par test !')).toBeInTheDocument()
    expect(within(result).getByText('Niveau débloqué : Intermédiaire')).toBeInTheDocument()
    expect(within(result).getByText('Tu gagnes 30 XP.')).toBeInTheDocument()
    expect(within(result).getByText('Série : 3 jours de suite !')).toBeInTheDocument()
    expect(within(result).getByRole('link', { name: 'Leçon suivante' })).toHaveAttribute(
      'href',
      '/lecons/31'
    )
    expect(within(result).queryByRole('button', { name: 'Réessayer' })).toBeNull()

    // Compte mis à jour sans le relire : de retour sur le chemin, le panneau a les XP du serveur
    setMedia(WIDE_QUERY, true)
    fireEvent.click(within(result).getByRole('link', { name: 'Retour au chemin' }))
    const panel = await screen.findByRole('complementary')
    await waitFor(() => expect(panel).toHaveTextContent(/130\sXP/))
    expect(panel).toHaveTextContent('3 jours de suite')
  })

  test('refait un exercice déjà validé : pas de « sauté par test » ; XP déjà comptés', async () => {
    const validated = makeExercise({
      level: {
        difficulty: 'debutant',
        title: 'Débutant',
        validated: true,
        validationMethod: 'saute_par_test',
      },
    })
    const again = {
      ...PASSED_WITH_SKIP,
      levelUnlocked: null,
      rewards: { ...PASSED_WITH_SKIP.rewards!, xpGained: 0 },
    }
    await openExercise(validated, makeUser(), {
      'POST /exercises/9/submit': { status: 200, body: { data: again } },
    })
    expect(screen.getByText(/Déjà réussi/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Vérifier' }))
    const result = await screen.findByTestId('exercise-result')
    expect(within(result).queryByText('Tu as sauté le niveau par test !')).toBeNull()
    expect(
      within(result).getByText('Exercice déjà compté aujourd’hui : pas de XP en plus.')
    ).toBeInTheDocument()
  })

  test('envoi impossible (réseau) : message, le code reste', async () => {
    const { view } = await openExercise()
    type(view, '<p>x</p>')
    fireEvent.click(screen.getByRole('button', { name: 'Vérifier' }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(view.state.doc.toString()).toBe('<p>x</p>')
  })
})

describe('exercice : refus de l’API', () => {
  test('email pas vérifié : « Vérifie ton email », renvoyer, changer, puis l’exercice s’ouvre', async () => {
    let verified = false
    const api = fakeApi({
      'GET /exercises/9': () => {
        if (verified) {
          return { status: 200, body: { data: makeExercise() } }
        }
        return {
          status: 403,
          body: apiErrors({ code: 'E_EMAIL_NOT_VERIFIED', message: 'Vérifie ton email.' }),
        }
      },
      'POST /account/email/verification': { status: 204 },
      'POST /account/email/verify': () => {
        verified = true
        return { status: 200, body: { data: makeUser({ emailVerified: true }) } }
      },
    })
    renderRoutes(routes, '/exercices/9', { user: makeUser({ emailVerified: false }) })

    const card = await screen.findByTestId('verify-card')
    expect(within(card).getByRole('heading', { name: 'Vérifie ton email' })).toBeInTheDocument()
    expect(
      within(card).getByText('Pour faire les exercices, vérifie d’abord ton email.')
    ).toBeInTheDocument()
    expect(
      within(card).getByRole('button', { name: 'Mauvais email ? Le changer' })
    ).toBeInTheDocument()

    fireEvent.click(within(card).getByRole('button', { name: 'Renvoyer le code' }))
    expect(await within(card).findByText('Nouveau code envoyé.')).toBeInTheDocument()
    expect(api.callsTo('POST /account/email/verification')).toHaveLength(1)

    const user = userEvent.setup()
    await user.click(screen.getAllByRole('textbox')[0]!)
    await user.keyboard('123456')
    expect(await screen.findByRole('heading', { name: 'Ta première page' })).toBeInTheDocument()
    expect(api.callsTo('GET /exercises/9')).toHaveLength(2)
  })

  test('« Mauvais email ? Le changer » ouvre le formulaire de changement', async () => {
    fakeApi({
      'GET /exercises/9': {
        status: 403,
        body: apiErrors({ code: 'E_EMAIL_NOT_VERIFIED', message: 'Vérifie ton email.' }),
      },
    })
    renderRoutes(routes, '/exercices/9', { user: makeUser({ emailVerified: false }) })
    fireEvent.click(await screen.findByRole('button', { name: 'Mauvais email ? Le changer' }))
    expect(await screen.findByLabelText('Nouvel email')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Mauvais email ? Le changer' })).toBeInTheDocument()
  })

  test('invité : créer un profil ou se connecter, puis revenir à l’exercice', async () => {
    fakeApi({
      'GET /exercises/9': {
        status: 403,
        body: apiErrors({ code: 'E_ACCOUNT_REQUIRED', message: 'Crée ton profil pour continuer.' }),
      },
    })
    renderRoutes(routes, '/exercices/9', { user: makeGuest() })
    expect(
      await screen.findByRole('heading', { name: 'Crée ton profil pour continuer' })
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Créer un profil' })).toHaveAttribute(
      'href',
      '/inscription?suite=%2Fexercices%2F9'
    )
  })

  test('niveau verrouillé : message du serveur ; hors ligne : « Réessayer »', async () => {
    fakeApi({
      'GET /exercises/9': {
        status: 403,
        body: apiErrors({ code: 'E_LOCKED', message: 'Valide d’abord le niveau précédent.' }),
      },
    })
    const first = renderRoutes(routes, '/exercices/9', { user: makeUser() })
    expect(await screen.findByRole('heading', { name: 'Exercice verrouillé' })).toBeInTheDocument()
    expect(screen.getByText('Valide d’abord le niveau précédent.')).toBeInTheDocument()
    first.unmount()

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.reject(new TypeError('Failed to fetch')))
    )
    renderRoutes(routes, '/exercices/9', { user: makeUser() })
    expect(await screen.findByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
  })
})

describe('exercice : aperçu', () => {
  test('téléphone : aperçu caché, « Aperçu » le montre ; page isolée sans aucune permission', async () => {
    const { view } = await openExercise()
    expect(screen.queryByTestId('preview-frame')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Aperçu' }))
    const frame = await screen.findByTestId('preview-frame')
    expect(frame).toHaveAttribute('sandbox', '')
    type(view, '<h1>Salut</h1>')
    await waitFor(() => expect(frame.getAttribute('srcdoc')).toContain('<h1>Salut</h1>'))
  })

  test('grand écran : deux colonnes, aperçu toujours visible', async () => {
    setMedia(TWO_COLUMNS, true)
    await openExercise()
    expect(screen.getByTestId('preview-frame')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Aperçu' })).toBeNull()
  })

  test('CSS : le HTML d’aperçu de l’exercice avec le CSS de l’élève', async () => {
    setMedia(TWO_COLUMNS, true)
    await openExercise(
      makeExercise({
        language: 'css',
        starterCode: 'h1 { color: red }',
        previewHtml: '<h1>Mon titre</h1>',
      })
    )
    const srcdoc = screen.getByTestId('preview-frame').getAttribute('srcdoc') ?? ''
    expect(srcdoc).toContain('<style>h1 { color: red }</style><h1>Mon titre</h1>')
  })
})

describe('exercice : console JavaScript', () => {
  async function openJs() {
    setMedia(TWO_COLUMNS, true)
    return openExercise(makeExercise({ language: 'js', starterCode: 'console.log("Total : 5")' }))
  }

  function sendFromRunner(data: unknown) {
    const frame = screen.getByTestId('runner-frame') as HTMLIFrameElement
    act(() => {
      window.dispatchEvent(new MessageEvent('message', { data, source: frame.contentWindow }))
    })
  }

  test('« Lancer le code » : iframe isolée (scripts seulement), lignes de console, fin', async () => {
    await openJs()
    fireEvent.click(screen.getByRole('button', { name: 'Lancer le code' }))
    const frame = screen.getByTestId('runner-frame')
    expect(frame).toHaveAttribute('sandbox', 'allow-scripts')
    expect(screen.getByTestId('console-status')).toHaveTextContent('Ton code tourne…')

    sendFromRunner({ run: 1, type: 'log', text: 'Total : 5' })
    sendFromRunner({ run: 1, type: 'error', text: 'TypeError: x' })
    // D'un ancien lancement, ou d'une autre fenêtre : ignorés
    sendFromRunner({ run: 0, type: 'log', text: 'ancien' })
    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', {
          data: { run: 1, type: 'log', text: 'intrus' },
          source: window,
        })
      )
    })
    sendFromRunner({ run: 1, type: 'done' })

    const console = screen.getByTestId('console')
    expect(within(console).getByText('Total : 5')).toBeInTheDocument()
    expect(within(console).getByText(/TypeError: x/)).toBeInTheDocument()
    expect(within(console).queryByText('ancien')).toBeNull()
    expect(within(console).queryByText('intrus')).toBeNull()
    expect(screen.getByRole('button', { name: 'Lancer le code' })).toBeInTheDocument()
  })

  test('« Arrêter » retire l’iframe (et son Worker) tout de suite', async () => {
    await openJs()
    fireEvent.click(screen.getByRole('button', { name: 'Lancer le code' }))
    fireEvent.click(screen.getByRole('button', { name: 'Arrêter' }))
    expect(screen.queryByTestId('runner-frame')).toBeNull()
    expect(screen.getByTestId('console-status')).toHaveTextContent('Arrêté.')
  })

  test('délai maximum : boucle sans fin arrêtée au bout de 3 s', async () => {
    await openJs()
    vi.useFakeTimers()
    fireEvent.click(screen.getByRole('button', { name: 'Lancer le code' }))
    act(() => {
      vi.advanceTimersByTime(PREVIEW_TIME_LIMIT_MS - 10)
    })
    expect(screen.getByTestId('runner-frame')).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(20)
    })
    expect(screen.queryByTestId('runner-frame')).toBeNull()
    expect(screen.getByTestId('console-status')).toHaveTextContent(
      'Arrêté au bout de 3 s : ton code tourne trop longtemps'
    )
  })

  test('code fini avant le délai : l’iframe part quand même au bout du délai, sans message', async () => {
    await openJs()
    vi.useFakeTimers()
    fireEvent.click(screen.getByRole('button', { name: 'Lancer le code' }))
    sendFromRunner({ run: 1, type: 'done' })
    act(() => {
      vi.advanceTimersByTime(PREVIEW_TIME_LIMIT_MS + 10)
    })
    expect(screen.queryByTestId('runner-frame')).toBeNull()
    expect(screen.getByTestId('console-status')).toHaveTextContent('Ton code n’a rien affiché.')
  })
})
