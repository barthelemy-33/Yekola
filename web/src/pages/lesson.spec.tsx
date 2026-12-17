import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routes } from '../router.tsx'
import { makeGuest, makeUser, renderRoutes } from '../test/render.tsx'
import { apiErrors, fakeApi, type FakeCall } from '../test/fake_api.ts'
import { resetSounds } from '../lib/sounds.ts'
import { EndScreen } from '../components/lesson/end_screen.tsx'
import { setMedia } from '../test/media.ts'
import { synthFrequencies } from '../lib/sounds.ts'
import { PATTERNS, setVibrationsEnabled } from '../lib/vibration.ts'
import { fakeVibrate, removeVibrate } from '../test/vibrate.ts'
import type { AnswerResult, Lesson, QuizResult } from '../lib/types.ts'
import { makePlan } from '../test/courses.ts'

/** Leçon de test : 2 étapes (la 2e avec du code), 3 questions. Bonne réponse : id × 10. */
function makeLesson(): Lesson {
  return {
    id: 3,
    title: 'Les titres',
    kind: 'lecon',
    position: 3,
    quizPassScore: 80,
    course: { slug: 'html', title: 'HTML' },
    level: { difficulty: 'debutant', title: 'Les bases' },
    steps: [
      {
        position: 1,
        type: 'explication',
        content: 'Un **titre** s’écrit avec `<h1>`.',
        code: null,
        codeLanguage: null,
      },
      {
        position: 2,
        type: 'exemple',
        content: 'Exemple *complet* :',
        code: '<h1>Pagnes de Grâce</h1>',
        codeLanguage: 'html',
      },
    ],
    quiz: [
      {
        id: 1,
        question: 'Quelle balise pour le titre principal ?',
        position: 1,
        options: [
          { id: 11, label: '`<p>`' },
          { id: 10, label: '`<h1>`' },
        ],
      },
      {
        id: 2,
        question: 'Combien de niveaux de titres ?',
        position: 2,
        options: [
          { id: 20, label: '6' },
          { id: 21, label: '3' },
        ],
      },
      {
        id: 3,
        question: 'Le titre s’affiche-t-il en gras ?',
        position: 3,
        options: [
          { id: 30, label: 'Oui' },
          { id: 31, label: 'Non' },
        ],
      },
    ],
    progress: null,
  }
}

/**
 * Faux serveur du QCM, avec les mêmes règles que l'api : la première réponse
 * de chaque question compte, la dernière première réponse porte le résultat.
 */
function quizServer(
  lesson = makeLesson(),
  next: QuizResult['next'] = null,
  extra: Parameters<typeof fakeApi>[0] = {},
  /** Récompenses renvoyées si le QCM est réussi (élève). */
  rewards: QuizResult['rewards'] = null
) {
  let first: Record<number, boolean> = {}
  let order: number[] = []
  const api = fakeApi({
    ...extra,
    [`GET /lessons/${lesson.id}`]: { status: 200, body: { data: lesson } },
    [`POST /lessons/${lesson.id}/quiz/start`]: () => {
      first = {}
      order = []
      return { status: 201, body: { data: { total: lesson.quiz.length } } }
    },
    [`POST /lessons/${lesson.id}/quiz/answer`]: (call: FakeCall) => {
      const { questionId, optionId } = call.body as { questionId: number; optionId: number }
      const correct = optionId === questionId * 10
      let counted = false
      if (!(questionId in first)) {
        first[questionId] = correct
        order.push(questionId)
        counted = true
      }
      let result: QuizResult | null = null
      if (counted && order.length === lesson.quiz.length) {
        let good = 0
        const results = []
        for (const id of order) {
          if (first[id]) {
            good++
          }
          results.push({
            questionId: id,
            correct: first[id] ?? false,
            explanation: null,
            correctOptionId: id * 10,
          })
        }
        const score = Math.floor((good * 100) / lesson.quiz.length)
        const passed = score >= 80
        result = {
          passed,
          score,
          passScore: 80,
          correctCount: good,
          total: lesson.quiz.length,
          results,
          progress: { attempts: 1, bestScore: score, completedAt: null },
          next,
          courseCompleted: false,
          unlocked: null,
          rewards: null,
        }
        if (passed) {
          result.rewards = rewards
        }
      }
      const data: AnswerResult = {
        questionId,
        correct,
        correctOptionId: questionId * 10,
        explanation: `Explication ${questionId}`,
        counted,
        remaining: lesson.quiz.length - order.length,
        result,
      }
      return { status: 200, body: { data } }
    },
  })
  return api
}

// QCM joué en entier (jusqu'à 5 réponses) : sous la charge de toute la suite, 5 s ne suffisent pas toujours.
vi.setConfig({ testTimeout: 15_000 })

/** Contextes audio créés, et notes jouées (en hertz). */
const sounds: string[] = []
const tones: number[] = []

beforeEach(() => {
  sounds.length = 0
  tones.length = 0
  resetSounds()
  // Faux Web Audio : on note les contextes créés et les notes jouées.
  class FakeContext {
    currentTime = 0
    destination = {}
    createOscillator() {
      const oscillator = {
        type: '',
        frequency: {
          set value(hertz: number) {
            tones.push(hertz)
          },
        },
        connect: () => {},
        start: () => {},
        stop: () => {},
      }
      return oscillator
    }
    createGain() {
      return {
        gain: {
          setValueAtTime: () => {},
          linearRampToValueAtTime: () => {},
          exponentialRampToValueAtTime: () => {},
        },
        connect: () => {},
      }
    }
    createBiquadFilter() {
      return { type: '', frequency: { value: 0 }, connect: () => {} }
    }
  }
  vi.stubGlobal(
    'AudioContext',
    class extends FakeContext {
      constructor() {
        super()
        sounds.push('contexte')
      }
    }
  )
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
})

afterEach(() => {
  vi.unstubAllGlobals()
})

/** Va jusqu'au QCM (lit les 2 étapes). */
async function reachQuiz(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: 'Continuer' }))
  await user.click(screen.getByRole('button', { name: 'Commencer le QCM' }))
  await screen.findByText('Question 1 sur 3')
}

async function answer(user: ReturnType<typeof userEvent.setup>, label: string) {
  await user.click(screen.getByRole('button', { name: label }))
  await user.click(screen.getByRole('button', { name: 'Valider' }))
  await screen.findByRole('status')
}

function progressValue() {
  return screen
    .getByRole('progressbar', { name: 'Avancement de la leçon' })
    .getAttribute('aria-valuenow')
}

describe('lecteur de leçon : étapes', () => {
  test('étapes une par une, Markdown appliqué, barre d’avancement, pas de menu', async () => {
    quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()

    expect(await screen.findByText('Étape 1 sur 2')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Les titres', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('titre').tagName).toBe('STRONG')
    expect(screen.getByText('<h1>').tagName).toBe('CODE')
    expect(progressValue()).toBe('0')
    expect(screen.queryByRole('navigation')).toBeNull()
    expect(screen.getByRole('link', { name: 'Quitter la leçon' })).toHaveAttribute(
      'href',
      '/cours/html'
    )

    await user.click(screen.getByRole('button', { name: 'Continuer' }))
    expect(screen.getByText('Étape 2 sur 2')).toBeInTheDocument()
    expect(screen.getByText('complet').tagName).toBe('EM')
    // 1 étape lue sur 5 éléments (2 étapes + 3 questions).
    expect(progressValue()).toBe('20')
    expect(screen.getByRole('button', { name: 'Commencer le QCM' })).toBeInTheDocument()
  })

  test('bloc de code : défilement au clavier, bouton Copier', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    // Après setup() : userEvent remplace le presse-papiers.
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    await user.click(await screen.findByRole('button', { name: 'Continuer' }))

    const block = screen.getByLabelText('Exemple de code')
    expect(block.tagName).toBe('PRE')
    expect(block).toHaveAttribute('tabindex', '0')
    expect(block).toHaveClass('code-block')
    expect(block.textContent).toBe('<h1>Pagnes de Grâce</h1>')

    await user.click(screen.getByRole('button', { name: 'Copier' }))
    expect(writeText).toHaveBeenCalledWith('<h1>Pagnes de Grâce</h1>')
    expect(await screen.findByRole('button', { name: 'Copié !' })).toBeInTheDocument()
  })

  test('code plus large que l’écran : « Glisse pour voir la suite », jusqu’au premier glissement', async () => {
    const scrollWidth = vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(914)
    const clientWidth = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(324)
    quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Continuer' }))
    expect(screen.getByText('Glisse pour voir la suite →')).toBeInTheDocument()
    fireEvent.scroll(screen.getByLabelText('Exemple de code'))
    expect(screen.queryByText('Glisse pour voir la suite →')).toBeNull()
    scrollWidth.mockRestore()
    clientWidth.mockRestore()
  })

  test('code qui tient dans l’écran : pas d’indication', async () => {
    const scrollWidth = vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(324)
    const clientWidth = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(324)
    quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Continuer' }))
    expect(screen.getByLabelText('Exemple de code')).toBeInTheDocument()
    expect(screen.queryByText('Glisse pour voir la suite →')).toBeNull()
    scrollWidth.mockRestore()
    clientWidth.mockRestore()
  })

  test('copie refusée : message « Copie impossible »', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('refusé'))
    quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    // Après setup() : userEvent remplace le presse-papiers.
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    await user.click(await screen.findByRole('button', { name: 'Continuer' }))
    await user.click(screen.getByRole('button', { name: 'Copier' }))
    expect(await screen.findByRole('button', { name: 'Copie impossible' })).toBeInTheDocument()
  })
})

describe('lecteur de leçon : QCM', () => {
  test('bonne réponse : barre verte, son, puis question suivante', async () => {
    const api = quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await reachQuiz(user)
    expect(api.callsTo('POST /lessons/3/quiz/start')).toHaveLength(1)

    // Pas de son avant le premier toucher de l'élève sur « Valider ».
    expect(sounds).toEqual([])
    expect(screen.getByRole('button', { name: 'Valider' })).toBeDisabled()
    await answer(user, '<h1>')

    const bar = screen.getByRole('status')
    expect(within(bar).getByText('Bien joué !')).toBeInTheDocument()
    expect(within(bar).queryByText(/Bonne réponse/)).toBeNull()
    expect(sounds).toEqual(['contexte'])
    expect(tones).toEqual(synthFrequencies('correct'))
    expect(api.callsTo('POST /lessons/3/quiz/answer')[0]?.body).toEqual({
      questionId: 1,
      optionId: 10,
    })
    // La question réussie fait avancer la barre : 2 étapes + 1 question sur 5.
    expect(progressValue()).toBe('60')

    await user.click(within(bar).getByRole('button', { name: 'Continuer' }))
    expect(screen.getByText('Question 2 sur 3')).toBeInTheDocument()
    expect(screen.queryByRole('status')).toBeNull()
  })

  test('mauvaise réponse : barre rouge, bonne réponse, explication, reprise à la fin', async () => {
    quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await reachQuiz(user)

    await answer(user, '<p>')
    expect(tones).toEqual(synthFrequencies('wrong'))
    const bar = screen.getByRole('status')
    expect(within(bar).getByText('Presque !')).toBeInTheDocument()
    expect(within(bar).getByText(/Bonne réponse :/)).toHaveTextContent('Bonne réponse : <h1>')
    // La réponse choisie secoue, la bonne est marquée.
    expect(screen.getByRole('button', { name: '<p>' })).toHaveClass('answer-shake')
    expect(screen.getByRole('button', { name: '<h1>' })).toHaveClass('border-success')

    const explain = within(bar).getByRole('button', { name: 'Explique ma réponse' })
    await user.click(explain)
    expect(within(bar).getByText('Explication 1')).toBeInTheDocument()
    await user.click(within(bar).getByRole('button', { name: 'Masquer l’explication' }))
    expect(within(bar).queryByText('Explication 1')).toBeNull()
    await user.click(within(bar).getByRole('button', { name: 'Continuer' }))

    await answer(user, '6')
    expect(screen.getByText('Exact !')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Continuer' }))
    await answer(user, 'Oui')
    await user.click(screen.getByRole('button', { name: 'Continuer' }))

    // La question ratée revient.
    expect(screen.getByText('On reprend cette question')).toBeInTheDocument()
    expect(screen.getByText('Quelle balise pour le titre principal ?')).toBeInTheDocument()
    await answer(user, '<h1>')
    // Pendant la correction de la reprise, on retrouve le numéro de la question.
    expect(screen.getByText('Question 1 sur 3')).toBeInTheDocument()
    expect(screen.queryByText('On reprend cette question')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Continuer' }))

    // Fin : le score compte la première réponse (2 sur 3).
    expect(await screen.findByText('Ton score : 66 %')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        name: 'Presque ! Il faut 80 % de bonnes réponses du premier coup pour réussir.',
      })
    ).toBeInTheDocument()
    expect(progressValue()).toBe('100')
  })

  test('réussite : score, son de fin, « Leçon suivante », revoir les réponses', async () => {
    quizServer(makeLesson(), { type: 'lesson', id: 4, title: 'Les paragraphes' })
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await reachQuiz(user)
    for (const label of ['<h1>', '6', 'Oui']) {
      await answer(user, label)
      await user.click(screen.getByRole('button', { name: 'Continuer' }))
    }

    expect(await screen.findByText('Ton score : 100 %')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Parfait, aucune erreur !' })).toBeInTheDocument()
    // Son de victoire (9 notes, accord final) après les 3 sons « juste ».
    const victory = synthFrequencies('done')
    expect(tones.slice(-victory.length)).toEqual(victory)
    expect(screen.getByRole('link', { name: 'Leçon suivante' })).toHaveAttribute(
      'href',
      '/lecons/4'
    )
    expect(screen.getByRole('link', { name: 'Retour au chemin' })).toHaveAttribute(
      'href',
      '/cours/html'
    )
    expect(screen.queryByRole('button', { name: 'Réessayer' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Revoir mes réponses' }))
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveTextContent('juste')
    expect(items[0]).toHaveTextContent('Ta réponse : <h1>')
  })

  test('prochaine étape = exercice : « Passer le test »', async () => {
    quizServer(makeLesson(), { type: 'exercise', id: 7, title: 'Ma page' })
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await reachQuiz(user)
    for (const label of ['<h1>', '6', 'Oui']) {
      await answer(user, label)
      await user.click(screen.getByRole('button', { name: 'Continuer' }))
    }
    expect(await screen.findByRole('link', { name: 'Passer le test' })).toHaveAttribute(
      'href',
      '/exercices/7'
    )
  })

  test('échec : « Revoir mes réponses », « Réessayer » relance le QCM, « Relire la leçon »', async () => {
    const api = quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await reachQuiz(user)
    for (const label of ['<p>', '3', 'Oui']) {
      await answer(user, label)
      await user.click(screen.getByRole('button', { name: 'Continuer' }))
    }
    // Reprises des deux questions ratées.
    await answer(user, '<h1>')
    await user.click(screen.getByRole('button', { name: 'Continuer' }))
    await answer(user, '6')
    await user.click(screen.getByRole('button', { name: 'Continuer' }))

    expect(await screen.findByText('Ton score : 33 %')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Revoir mes réponses' }))
    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('faux')
    expect(items[0]).toHaveTextContent('Ta réponse : <p>')
    expect(items[0]).toHaveTextContent('Bonne réponse : <h1>')
    expect(items[0]).toHaveTextContent('Explication 1')

    await user.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByText('Question 1 sur 3')).toBeInTheDocument()
    expect(api.callsTo('POST /lessons/3/quiz/start')).toHaveLength(2)

    // Relire : retour à la première étape.
    for (const label of ['<p>', '3', 'Non']) {
      await answer(user, label)
      await user.click(screen.getByRole('button', { name: 'Continuer' }))
    }
    for (const label of ['<h1>', '6', 'Oui']) {
      await answer(user, label)
      await user.click(screen.getByRole('button', { name: 'Continuer' }))
    }
    await user.click(await screen.findByRole('button', { name: 'Relire la leçon' }))
    expect(screen.getByText('Étape 1 sur 2')).toBeInTheDocument()
  })

  test('hors ligne : le QCM ne démarre pas (corrigé par le serveur), message clair, puis Réessayer', async () => {
    const lesson = makeLesson()
    let offline = true
    quizServer(lesson)
    const realFetch = globalThis.fetch
    vi.stubGlobal('fetch', async (input: string, init: RequestInit = {}) => {
      if (input.endsWith('/quiz/start') && offline) {
        throw new TypeError('Failed to fetch')
      }
      return realFetch(input, init)
    })
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Continuer' }))
    await user.click(screen.getByRole('button', { name: 'Commencer le QCM' }))
    expect(
      await screen.findByText(
        "Tu es hors ligne. Le QCM a besoin d'internet pour être corrigé : reconnecte-toi, puis réessaie."
      )
    ).toBeInTheDocument()
    // L'élève reste sur sa dernière étape, aucune question n'est affichée
    expect(screen.getByText('Étape 2 sur 2')).toBeInTheDocument()
    expect(screen.queryByText('Question 1 sur 3')).toBeNull()

    offline = false
    await user.click(screen.getByRole('button', { name: 'Commencer le QCM' }))
    expect(await screen.findByText('Question 1 sur 3')).toBeInTheDocument()
  })

  test('réponse perdue (pas de réseau) : message, puis la même réponse est renvoyée', async () => {
    const lesson = makeLesson()
    let fail = true
    const server = quizServer(lesson)
    const realFetch = globalThis.fetch
    vi.stubGlobal('fetch', async (input: string, init: RequestInit = {}) => {
      if (input.endsWith('/quiz/answer') && fail) {
        fail = false
        throw new TypeError('Failed to fetch')
      }
      return realFetch(input, init)
    })
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await reachQuiz(user)

    await user.click(screen.getByRole('button', { name: '<h1>' }))
    await user.click(screen.getByRole('button', { name: 'Valider' }))
    expect(
      await screen.findByText('Ta réponse n’est pas partie. Vérifie ta connexion, puis réessaie.')
    ).toBeInTheDocument()
    // Le choix est gardé : on renvoie la même réponse.
    expect(screen.getByRole('button', { name: '<h1>' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'Valider' }))
    expect(await screen.findByText('Bien joué !')).toBeInTheDocument()
    const sent = server.callsTo('POST /lessons/3/quiz/answer')
    expect(sent).toHaveLength(1)
    expect(sent[0]?.body).toEqual({ questionId: 1, optionId: 10 })
  })

  test('démarrage du QCM impossible : message, on reste sur la dernière étape', async () => {
    fakeApi({
      'GET /lessons/3': { status: 200, body: { data: makeLesson() } },
      'POST /lessons/3/quiz/start': {
        status: 403,
        body: apiErrors({ code: 'E_LOCKED', message: 'Termine d’abord la leçon précédente.' }),
      },
    })
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Continuer' }))
    await user.click(screen.getByRole('button', { name: 'Commencer le QCM' }))
    expect(await screen.findByText('Termine d’abord la leçon précédente.')).toBeInTheDocument()
    expect(screen.getByText('Étape 2 sur 2')).toBeInTheDocument()
  })

  test('réglage « Sons » coupé : aucun son', async () => {
    localStorage.setItem('yekola-sons', 'off')
    quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await reachQuiz(user)
    await answer(user, '<h1>')
    expect(sounds).toEqual([])
    expect(tones).toEqual([])
  })
})

describe('lecteur de leçon : combo et récompenses', () => {
  function tierOfBar() {
    return screen
      .getByRole('progressbar', { name: 'Avancement de la leçon' })
      .getAttribute('data-tier')
  }

  test('3 bonnes réponses de suite : « 3 de suite ! », barre jaune, son qui monte', async () => {
    quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await reachQuiz(user)
    expect(tierOfBar()).toBe('0')

    // Consigne en titre, au-dessus de la question
    expect(screen.getByText('Choisis la bonne réponse')).toBeInTheDocument()
    await answer(user, '<h1>')
    expect(screen.queryByText(/de suite/)).toBeNull()
    expect(screen.queryByTestId('combo-row')).toBeNull()
    expect(screen.getByTestId('star-burst')).toBeInTheDocument()
    expect(document.querySelector('.drawn-check')).not.toBeNull()
    expect(document.querySelectorAll('.progress-shine')).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Continuer' }))

    await answer(user, '6')
    expect(screen.queryByText(/de suite/)).toBeNull()
    expect(screen.queryByTestId('combo-row')).toBeNull()
    expect(tierOfBar()).toBe('0')
    await user.click(screen.getByRole('button', { name: 'Continuer' }))

    await answer(user, 'Oui')
    expect(screen.getByText('3 de suite !')).toBeInTheDocument()
    // « 3 d’affilée » au-dessus de la barre d’avancement
    expect(screen.getByTestId('combo-row')).toHaveTextContent('3 d’affilée')
    // Message du palier 1 (le combo monte de niveau)
    expect(screen.getByText('Ça continue !')).toBeInTheDocument()
    expect(tierOfBar()).toBe('1')
    // Chaque bonne réponse de suite sonne un ton plus haut
    expect(tones).toEqual([
      ...synthFrequencies('correct'),
      ...synthFrequencies('correct', 1),
      ...synthFrequencies('correct', 2),
    ])
  })

  test('une erreur remet le combo à zéro : son de départ, barre bleue', async () => {
    quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await reachQuiz(user)

    await answer(user, '<h1>')
    await user.click(screen.getByRole('button', { name: 'Continuer' }))
    await answer(user, '3')
    expect(screen.queryByTestId('combo-row')).toBeNull()
    // Mauvaise réponse : pas d'étoiles, pas de reflet, croix
    expect(screen.queryByTestId('star-burst')).toBeNull()
    expect(document.querySelector('.drawn-check')).toBeNull()
    expect(document.querySelectorAll('.progress-shine')).toHaveLength(0)
    await user.click(screen.getByRole('button', { name: 'Continuer' }))
    tones.length = 0
    await answer(user, 'Oui')
    expect(tones).toEqual(synthFrequencies('correct'))
    expect(tierOfBar()).toBe('0')
  })

  test('moins de mouvement demandé : pas d’étoiles, la coche est là', async () => {
    setMedia('(prefers-reduced-motion: reduce)', true)
    quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await reachQuiz(user)
    await answer(user, '<h1>')
    expect(screen.queryByTestId('star-burst')).toBeNull()
    expect(document.querySelector('.drawn-check')).not.toBeNull()
  })

  test('réussite : confettis ; échec : aucun', async () => {
    quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await reachQuiz(user)
    for (const label of ['<p>', '3', 'Oui', '<h1>', '6']) {
      await answer(user, label)
      await user.click(screen.getByRole('button', { name: 'Continuer' }))
    }
    expect(await screen.findByText('Ton score : 33 %')).toBeInTheDocument()
    expect(screen.queryByTestId('confetti')).toBeNull()
  })
})

describe('lecteur de leçon : vibrations et éclat sur le chemin', () => {
  afterEach(() => {
    removeVibrate()
  })

  test('Android : courte vibration à chaque bonne réponse, aucune sur une erreur', async () => {
    const vibrations = fakeVibrate()
    quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await reachQuiz(user)
    await answer(user, '<h1>')
    expect(vibrations.mock.calls).toEqual([[PATTERNS.correct]])
    await user.click(screen.getByRole('button', { name: 'Continuer' }))
    await answer(user, '3')
    expect(vibrations).toHaveBeenCalledTimes(1)
  })

  test('leçon réussie : longue vibration, et son nœud brillera sur le chemin', async () => {
    const vibrations = fakeVibrate()
    quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await reachQuiz(user)
    for (const label of ['<h1>', '6', 'Oui']) {
      await answer(user, label)
      await user.click(screen.getByRole('button', { name: 'Continuer' }))
    }
    await screen.findByRole('heading', { name: 'Parfait, aucune erreur !' })
    expect(vibrations.mock.calls).toEqual([
      [PATTERNS.correct],
      [PATTERNS.correct],
      [PATTERNS.correct],
      [PATTERNS.done],
    ])
    expect(sessionStorage.getItem('yekola-lecon-reussie')).toBe('3')
  })

  test('leçon ratée : pas de longue vibration, pas d’éclat', async () => {
    const vibrations = fakeVibrate()
    quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await reachQuiz(user)
    // 1 juste sur 3, puis les deux reprises justes : 3 courtes vibrations
    for (const label of ['<p>', '3', 'Oui', '<h1>', '6']) {
      await answer(user, label)
      await user.click(screen.getByRole('button', { name: 'Continuer' }))
    }
    await screen.findByRole('button', { name: 'Réessayer' })
    expect(vibrations.mock.calls).toEqual([
      [PATTERNS.correct],
      [PATTERNS.correct],
      [PATTERNS.correct],
    ])
    expect(sessionStorage.getItem('yekola-lecon-reussie')).toBeNull()
  })

  test('réglage « Vibrations » coupé : rien ne vibre', async () => {
    const vibrations = fakeVibrate()
    setVibrationsEnabled(false)
    quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await reachQuiz(user)
    await answer(user, '<h1>')
    expect(vibrations).not.toHaveBeenCalled()
  })

  test('ouvrir une autre leçon oublie l’éclat de la précédente', async () => {
    sessionStorage.setItem('yekola-lecon-reussie', '2')
    quizServer()
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    await screen.findByRole('button', { name: 'Continuer' })
    expect(sessionStorage.getItem('yekola-lecon-reussie')).toBeNull()
  })
})

describe('lecteur de leçon : invité (parcours d’entrée)', () => {
  /** Session relue après l'ouverture : le serveur a compté la leçon. */
  function meAfterOpening(left: number) {
    return {
      'GET /auth/me': { status: 200, body: { data: makeGuest({ guestLessonsLeft: left }) } },
    }
  }

  async function passQuiz(user: ReturnType<typeof userEvent.setup>) {
    await reachQuiz(user)
    for (const label of ['<h1>', '6', 'Oui']) {
      await answer(user, label)
      await user.click(screen.getByRole('button', { name: 'Continuer' }))
    }
  }

  test('1re leçon réussie : « C’est le moment de créer ton profil », puis « Plus tard »', async () => {
    const api = quizServer(
      makeLesson(),
      { type: 'lesson', id: 4, title: 'Les paragraphes' },
      meAfterOpening(1)
    )
    renderRoutes(routes, '/lecons/3', { user: makeGuest({ guestLessonsLeft: 2 }) })
    const user = userEvent.setup()
    // À l'ouverture, le compteur est relu (la leçon vient d'être comptée)
    await waitFor(() => expect(api.callsTo('GET /auth/me')).toHaveLength(1))
    await passQuiz(user)

    expect(
      await screen.findByRole('heading', { name: "C'est le moment de créer ton profil" })
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Créer un profil' })).toHaveAttribute(
      'href',
      `/inscription?suite=${encodeURIComponent('/lecons/4')}`
    )
    // L'invite remplace la suite habituelle…
    expect(screen.queryByRole('link', { name: 'Leçon suivante' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Plus tard' }))
    // … et « Plus tard » la rend
    expect(
      screen.queryByRole('heading', { name: "C'est le moment de créer ton profil" })
    ).toBeNull()
    expect(screen.getByRole('link', { name: 'Leçon suivante' })).toHaveAttribute(
      'href',
      '/lecons/4'
    )
  })

  test('QCM raté : pas d’invite (ni pendant « Réessayer »), seulement après la réussite', async () => {
    quizServer(makeLesson(), null, meAfterOpening(1))
    renderRoutes(routes, '/lecons/3', { user: makeGuest({ guestLessonsLeft: 2 }) })
    const user = userEvent.setup()
    await reachQuiz(user)
    for (const label of ['<p>', '3', 'Oui', '<h1>', '6']) {
      await answer(user, label)
      await user.click(screen.getByRole('button', { name: 'Continuer' }))
    }
    await screen.findByRole('button', { name: 'Réessayer' })
    expect(
      screen.queryByRole('heading', { name: "C'est le moment de créer ton profil" })
    ).toBeNull()
    expect(screen.queryByRole('link', { name: 'Créer un profil' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Réessayer' }))
    await screen.findByText('Question 1 sur 3')
    expect(screen.queryByRole('link', { name: 'Créer un profil' })).toBeNull()
    for (const label of ['<h1>', '6', 'Oui']) {
      await answer(user, label)
      await user.click(screen.getByRole('button', { name: 'Continuer' }))
    }
    expect(
      await screen.findByRole('heading', { name: "C'est le moment de créer ton profil" })
    ).toBeInTheDocument()
  })

  test('2e leçon réussie : compte obligatoire, pas de « Plus tard » ni de leçon suivante', async () => {
    quizServer(makeLesson(), { type: 'lesson', id: 4, title: 'Les paragraphes' }, meAfterOpening(0))
    renderRoutes(routes, '/lecons/3', { user: makeGuest({ guestLessonsLeft: 1 }) })
    const user = userEvent.setup()
    await passQuiz(user)

    expect(
      await screen.findByRole('heading', { name: 'Crée ton profil pour continuer' })
    ).toBeInTheDocument()
    const suite = encodeURIComponent('/lecons/4')
    expect(screen.getByRole('link', { name: 'Créer un profil' })).toHaveAttribute(
      'href',
      `/inscription?suite=${suite}`
    )
    expect(screen.getByRole('link', { name: "J'ai déjà un compte" })).toHaveAttribute(
      'href',
      `/connexion?suite=${suite}`
    )
    expect(screen.getByRole('link', { name: 'Retour au chemin' })).toHaveAttribute(
      'href',
      '/cours/html'
    )
    expect(screen.queryByRole('button', { name: 'Plus tard' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Leçon suivante' })).toBeNull()
  })

  test('compteur impossible à relire (réseau) : la leçon continue, pas « Pas de connexion »', async () => {
    const api = quizServer(makeLesson(), null, {
      'GET /auth/me': { status: 500, body: apiErrors({ code: 'E_UNKNOWN', message: 'Oups' }) },
    })
    renderRoutes(routes, '/lecons/3', { user: makeGuest({ guestLessonsLeft: 2 }) })
    await waitFor(() => expect(api.callsTo('GET /auth/me')).toHaveLength(1))
    expect(await screen.findByRole('button', { name: 'Continuer' })).toBeInTheDocument()
    expect(screen.queryByText('Pas de connexion')).toBeNull()
  })

  test('vrai compte : jamais d’invite, et le compteur n’est pas relu', async () => {
    const api = quizServer(makeLesson(), { type: 'lesson', id: 4, title: 'Les paragraphes' })
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await passQuiz(user)
    expect(await screen.findByRole('link', { name: 'Leçon suivante' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Créer un profil' })).toBeNull()
    expect(api.callsTo('GET /auth/me')).toHaveLength(0)
  })

  test('3e leçon refusée par le serveur : « Crée ton profil pour continuer »', async () => {
    const api = fakeApi({
      'GET /lessons/5': {
        status: 403,
        body: apiErrors({
          code: 'E_ACCOUNT_REQUIRED',
          message: 'Tu as fait tes 2 leçons d’essai : crée ton profil pour continuer.',
        }),
      },
    })
    renderRoutes(routes, '/lecons/5', { user: makeGuest({ guestLessonsLeft: 0 }) })
    expect(
      await screen.findByRole('heading', { name: 'Crée ton profil pour continuer' })
    ).toBeInTheDocument()
    expect(
      screen.getByText('Tu as fait tes 2 leçons d’essai : crée ton profil pour continuer.')
    ).toBeInTheDocument()
    const suite = encodeURIComponent('/lecons/5')
    expect(screen.getByRole('link', { name: 'Créer un profil' })).toHaveAttribute(
      'href',
      `/inscription?suite=${suite}`
    )
    expect(screen.getByRole('link', { name: "J'ai déjà un compte" })).toHaveAttribute(
      'href',
      `/connexion?suite=${suite}`
    )
    // Leçon pas ouverte : rien n'a été compté, le compteur n'est pas relu
    expect(api.callsTo('GET /auth/me')).toHaveLength(0)
  })
})

describe('lecteur de leçon : cas particuliers', () => {
  test('leçon verrouillée : message de l’API et retour', async () => {
    fakeApi({
      'GET /lessons/3': {
        status: 403,
        body: apiErrors({ code: 'E_LOCKED', message: 'Termine d’abord la leçon précédente.' }),
      },
    })
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    expect(await screen.findByRole('heading', { name: 'Leçon verrouillée' })).toBeInTheDocument()
    expect(screen.getByText('Termine d’abord la leçon précédente.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Retour au chemin' })).toHaveAttribute(
      'href',
      '/apprendre'
    )
  })

  test('cours pas suivi : lien vers le catalogue', async () => {
    fakeApi({
      'GET /lessons/3': {
        status: 403,
        body: apiErrors({ code: 'E_NOT_ENROLLED', message: 'Pas inscrit.' }),
      },
    })
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    expect(
      await screen.findByRole('heading', { name: 'Tu ne suis pas ce cours' })
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir les cours' })).toHaveAttribute('href', '/cours')
  })

  test('leçon introuvable', async () => {
    fakeApi({})
    renderRoutes(routes, '/lecons/999', { user: makeUser() })
    expect(await screen.findByRole('heading', { name: 'Leçon introuvable' })).toBeInTheDocument()
  })

  test('pas de réseau : « Pas de connexion », Réessayer recharge la leçon', async () => {
    let calls = 0
    fakeApi({
      'GET /lessons/3': () => {
        calls++
        if (calls === 1) {
          return { status: 503 }
        }
        return { status: 200, body: { data: makeLesson() } }
      },
    })
    renderRoutes(routes, '/lecons/3', { user: makeUser() })
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByText('Étape 1 sur 2')).toBeInTheDocument()
  })

  test('visiteur : carte « Crée un profil », aucun appel à l’API', async () => {
    const api = fakeApi({})
    renderRoutes(routes, '/lecons/3')
    expect(
      await screen.findByRole('heading', { name: 'Crée un profil pour garder ta progression' })
    ).toBeInTheDocument()
    expect(screen.queryByRole('navigation')).toBeNull()
    expect(api.calls).toHaveLength(0)
  })
})

describe('chemin du cours : étapes et « Continuer »', () => {
  test('leçon déjà ouverte : bulle et carte « Continuer », nombre d’étapes', async () => {
    const plan = makePlan()
    const level = plan.levels[0]
    const next = level?.lessons[2]
    if (next) {
      next.started = true
      next.stepsCount = 5
    }
    Element.prototype.scrollIntoView = vi.fn()
    fakeApi({ 'GET /courses/html': { status: 200, body: { data: plan } } })
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    const user = userEvent.setup()

    const node = await screen.findByRole('button', { name: /Les titres, prochaine leçon/ })
    expect(node.closest('li')).toHaveTextContent('Continuer')
    await user.click(node)
    expect(screen.getByText('5 étapes')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continuer' })).toHaveAttribute('href', '/lecons/3')

    await user.click(screen.getByRole('button', { name: /Les paragraphes, verrouillée/ }))
    expect(screen.getByText('3 étapes')).toBeInTheDocument()
  })

  test('prochaine leçon : onde douce autour du nœud', async () => {
    Element.prototype.scrollIntoView = vi.fn()
    fakeApi({ 'GET /courses/html': { status: 200, body: { data: makePlan() } } })
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    const node = await screen.findByRole('button', { name: /Les titres, prochaine leçon/ })
    expect(node).toHaveClass('path-node-next')
    expect(document.querySelectorAll('.path-node-next')).toHaveLength(1)
  })

  test('leçon tout juste réussie : éclat de lumière sur son nœud, une seule fois', async () => {
    Element.prototype.scrollIntoView = vi.fn()
    sessionStorage.setItem('yekola-lecon-reussie', '2')
    fakeApi({ 'GET /courses/html': { status: 200, body: { data: makePlan() } } })
    const first = renderRoutes(routes, '/cours/html', { user: makeUser() })
    const done = await screen.findByRole('button', { name: /Ma première page/ })
    const bursts = screen.getAllByTestId('light-burst')
    expect(bursts).toHaveLength(1)
    expect(done.closest('li')).toContainElement(bursts[0] ?? null)
    // Oublié par un effet, juste après l'affichage
    await waitFor(() => expect(sessionStorage.getItem('yekola-lecon-reussie')).toBeNull())

    // Revenir sur le chemin : plus d'éclat
    first.unmount()
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    await screen.findByRole('button', { name: /Ma première page/ })
    expect(screen.queryByTestId('light-burst')).toBeNull()
  })

  test('éclat seulement sur une leçon terminée, jamais avec moins de mouvement', async () => {
    Element.prototype.scrollIntoView = vi.fn()
    // Leçon 3 : pas encore terminée (c'est la prochaine)
    sessionStorage.setItem('yekola-lecon-reussie', '3')
    fakeApi({ 'GET /courses/html': { status: 200, body: { data: makePlan() } } })
    const first = renderRoutes(routes, '/cours/html', { user: makeUser() })
    await screen.findByRole('button', { name: /Les titres/ })
    expect(screen.queryByTestId('light-burst')).toBeNull()
    first.unmount()

    setMedia('(prefers-reduced-motion: reduce)', true)
    sessionStorage.setItem('yekola-lecon-reussie', '2')
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    await screen.findByRole('button', { name: /Ma première page/ })
    expect(screen.queryByTestId('light-burst')).toBeNull()
  })

  test('leçon jamais ouverte : bulle et carte « Commencer »', async () => {
    Element.prototype.scrollIntoView = vi.fn()
    fakeApi({ 'GET /courses/html': { status: 200, body: { data: makePlan() } } })
    renderRoutes(routes, '/cours/html', { user: makeUser() })
    const user = userEvent.setup()
    const node = await screen.findByRole('button', { name: /Les titres, prochaine leçon/ })
    expect(node.closest('li')).toHaveTextContent('Commencer')
    await user.click(node)
    expect(screen.getByRole('link', { name: 'Commencer' })).toHaveAttribute('href', '/lecons/3')
  })
})

describe('écran de fin', () => {
  function result(overrides: Partial<QuizResult>): QuizResult {
    return {
      passed: true,
      score: 80,
      passScore: 80,
      correctCount: 4,
      total: 5,
      results: [],
      progress: { attempts: 1, bestScore: 80, completedAt: null },
      next: null,
      courseCompleted: false,
      unlocked: null,
      rewards: null,
      ...overrides,
    }
  }

  function show(value: QuizResult) {
    const screenRoutes = [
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
    ]
    renderRoutes(screenRoutes, '/fin', { user: makeUser() })
  }

  test('réussi à 80 % : « Leçon réussie », pas « Parfait »', () => {
    show(result({}))
    expect(screen.getByRole('heading', { name: 'Leçon réussie !' })).toBeInTheDocument()
    expect(screen.getByText('Ton score : 80 %')).toBeInTheDocument()
  })

  test('le score monte de 0 jusqu’à sa valeur, chiffre par chiffre ; 36 confettis si réussi', async () => {
    show(result({}))
    const score = screen.getByTestId('score')
    expect(score).toHaveAttribute('aria-hidden', 'true')
    // Au départ, le nombre affiché est plus petit que le score
    expect(score.textContent).not.toBe('80 %')
    await waitFor(() => expect(score.textContent).toBe('80 %'))
    // Chaque chiffre est à part : il saute quand il change
    const digits = score.querySelectorAll('.score-digit')
    expect([...digits].map((digit) => digit.textContent)).toEqual(['8', '0'])
    const confetti = screen.getByTestId('confetti')
    expect(confetti.children).toHaveLength(36)
    expect(confetti).toHaveAttribute('aria-hidden', 'true')
  })

  test('échec : pas de confettis', () => {
    show(result({ passed: false, score: 40, correctCount: 2 }))
    expect(screen.queryByTestId('confetti')).toBeNull()
  })

  test('moins de mouvement demandé : score affiché tout de suite, pas de confettis', () => {
    setMedia('(prefers-reduced-motion: reduce)', true)
    show(result({}))
    expect(screen.getByTestId('score').textContent).toBe('80 %')
    expect(screen.queryByTestId('confetti')).toBeNull()
  })

  test('leçon débloquée et cours terminé annoncés ; seul bouton : retour au chemin', () => {
    show(
      result({
        score: 100,
        unlocked: { id: 4, title: 'Les paragraphes' },
        courseCompleted: true,
      })
    )
    expect(screen.getByText('Nouvelle leçon débloquée : Les paragraphes')).toBeInTheDocument()
    expect(screen.getByText('Bravo, tu as terminé ce cours !')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Retour au chemin' })).toHaveAttribute(
      'href',
      '/cours/html'
    )
  })
})

describe('lecteur de leçon : XP et série (élève)', () => {
  const REWARDS = {
    xpGained: 15,
    xpTotal: 40,
    streak: { count: 1, best: 3, goal: null, extended: true, goalReached: false },
  }

  async function passQuiz(user: ReturnType<typeof userEvent.setup>) {
    await reachQuiz(user)
    for (const label of ['<h1>', '6', 'Oui']) {
      await answer(user, label)
      await user.click(screen.getByRole('button', { name: 'Continuer' }))
    }
  }

  test('leçon réussie : XP et série du serveur, puis le compte est à jour sans relire /auth/me', async () => {
    const api = quizServer(
      makeLesson(),
      null,
      { 'GET /courses/html': { status: 200, body: { data: makePlan() } } },
      REWARDS
    )
    renderRoutes(routes, '/lecons/3', {
      user: makeUser({ xp: 25, streak: { count: 0, best: 3, goal: null, doneToday: false } }),
    })
    const user = userEvent.setup()
    await passQuiz(user)

    const rewards = await screen.findByTestId('rewards')
    expect(within(rewards).getByText('Tu gagnes 15 XP.')).toBeInTheDocument()
    expect(within(rewards).getByText('Série : 1 jour de suite !')).toBeInTheDocument()

    // Retour au chemin : la ligne « série » porte les valeurs du serveur
    await user.click(screen.getByRole('link', { name: 'Retour au chemin' }))
    expect(
      await screen.findByRole('link', { name: 'Ma série : 1 jour, 40 XP. Voir mon profil' })
    ).toHaveAttribute('href', '/profil')
    expect(api.callsTo('GET /auth/me')).toHaveLength(0)
  })

  test('QCM raté : pas de récompenses, le compte ne change pas', async () => {
    quizServer(
      makeLesson(),
      null,
      { 'GET /courses/html': { status: 200, body: { data: makePlan() } } },
      REWARDS
    )
    renderRoutes(routes, '/lecons/3', { user: makeUser({ xp: 25 }) })
    const user = userEvent.setup()
    await reachQuiz(user)
    // 1 juste sur 3, puis les deux reprises justes : 33 %
    for (const label of ['<p>', '3', 'Oui', '<h1>', '6']) {
      await answer(user, label)
      await user.click(screen.getByRole('button', { name: 'Continuer' }))
    }
    expect(await screen.findByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
    expect(screen.queryByTestId('rewards')).toBeNull()
    await user.click(screen.getByRole('link', { name: 'Retour au chemin' }))
    expect(
      await screen.findByRole('link', { name: 'Ma série : 0 jour, 25 XP. Voir mon profil' })
    ).toBeInTheDocument()
  })

  test('invité : ni XP ni série à la fin, ni sur le chemin', async () => {
    quizServer(makeLesson(), null, {
      'GET /auth/me': { status: 200, body: { data: makeGuest({ guestLessonsLeft: 1 }) } },
    })
    renderRoutes(routes, '/lecons/3', { user: makeGuest() })
    const user = userEvent.setup()
    await passQuiz(user)
    await screen.findByRole('heading', { name: "C'est le moment de créer ton profil" })
    expect(screen.queryByTestId('rewards')).toBeNull()
    expect(screen.queryByText(/XP/)).toBeNull()
  })
})
