import { describe, expect, test } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nProvider } from './i18n_context.tsx'
import { Markdown } from './markdown.tsx'
import { LessonStepView } from '../components/lesson/lesson_step.tsx'
import { QuestionView } from '../components/lesson/question_view.tsx'
import type { LessonStep } from './types.ts'

/**
 * Affiche CHAQUE leçon des 3 cours (vrais fichiers de api/content/fr) avec
 * les composants de la leçon, et vérifie qu'aucun marqueur Markdown brut
 * (* ou `) ne reste à l'écran hors du code.
 */

interface ContentStep {
  type: 'explication' | 'exemple'
  content: string
  code?: string
  codeLanguage?: 'html' | 'css' | 'js'
}
interface ContentQuestion {
  question: string
  explanation?: string
  options: { label: string; correct?: boolean }[]
}
interface ContentLesson {
  slug: string
  title: string
  steps: ContentStep[]
  quiz: ContentQuestion[]
}

// Fichiers des niveaux des 3 cours, lus tels quels dans l'api.
const LEVEL_FILES = import.meta.glob<{ default: { lessons: ContentLesson[] } }>(
  '../../../api/content/fr/*/{debutant,intermediaire,difficile}.ts'
)

async function loadLessons() {
  const lessons: { where: string; lesson: ContentLesson }[] = []
  const paths = Object.keys(LEVEL_FILES).sort()
  for (const path of paths) {
    const load = LEVEL_FILES[path]
    if (!load) {
      continue
    }
    const module = await load()
    const where = path.replace('../../../api/content/fr/', '').replace('.ts', '')
    for (const lesson of module.default.lessons) {
      lessons.push({ where: `${where}/${lesson.slug}`, lesson })
    }
  }
  return lessons
}

function renderLesson(lesson: ContentLesson): string {
  const parts = []
  let position = 0
  for (const step of lesson.steps) {
    position++
    const shown: LessonStep = {
      position,
      type: step.type,
      content: step.content,
      code: step.code ?? null,
      codeLanguage: step.codeLanguage ?? null,
    }
    parts.push(<LessonStepView key={`s${position}`} step={shown} />)
  }
  let id = 0
  for (const question of lesson.quiz) {
    id++
    const options = []
    for (const option of question.options) {
      id++
      options.push({ id, label: option.label })
    }
    parts.push(
      <QuestionView
        key={`q${id}`}
        question={{ id, question: question.question, position: id, options }}
        selected={null}
        checked={null}
        onSelect={() => {}}
      />
    )
    if (question.explanation) {
      parts.push(
        <p key={`e${id}`}>
          <Markdown text={question.explanation} />
        </p>
      )
    }
  }
  return renderToStaticMarkup(<I18nProvider>{parts}</I18nProvider>)
}

/** Nombre de morceaux de code `…` dans un texte. */
function codeSpans(text: string): number {
  return (text.match(/`[^`]+`/g) ?? []).length
}

describe('contenu réel des 3 cours', async () => {
  const lessons = await loadLessons()

  test('les 3 cours et leurs 9 niveaux sont lus (plus de 150 leçons)', () => {
    expect(Object.keys(LEVEL_FILES)).toHaveLength(9)
    expect(lessons.length).toBeGreaterThan(150)
  })

  // Plus de 150 leçons rendues : délai large quand toute la suite tourne en parallèle.
  test('chaque leçon s’affiche sans marqueur Markdown brut hors du code', () => {
    const problems: string[] = []
    for (const { where, lesson } of lessons) {
      const page = document.createElement('div')
      page.innerHTML = renderLesson(lesson)

      // Code : un bloc par étape qui en a un, un <code> par `…` des textes.
      let expectedSpans = 0
      let expectedBlocks = 0
      for (const step of lesson.steps) {
        expectedSpans += codeSpans(step.content)
        if (step.code) {
          expectedBlocks++
        }
      }
      for (const question of lesson.quiz) {
        expectedSpans += codeSpans(question.question) + codeSpans(question.explanation ?? '')
        for (const option of question.options) {
          expectedSpans += codeSpans(option.label)
        }
      }
      const spans = page.querySelectorAll('code.inline-code').length
      const blocks = page.querySelectorAll('pre.code-block').length
      if (spans !== expectedSpans) {
        problems.push(`${where} : ${spans} code(s) affiché(s) pour ${expectedSpans}`)
      }
      if (blocks !== expectedBlocks) {
        problems.push(`${where} : ${blocks} bloc(s) de code pour ${expectedBlocks}`)
      }

      // Hors du code, plus aucun * ni ` : toute la mise en forme a été appliquée.
      for (const code of page.querySelectorAll('code, pre')) {
        code.remove()
      }
      const text = page.textContent ?? ''
      for (const marker of ['*', '`']) {
        if (text.includes(marker)) {
          const at = text.indexOf(marker)
          problems.push(`${where} : « ${marker} » brut dans « ${text.slice(at - 30, at + 30)} »`)
        }
      }
    }
    expect(problems).toEqual([])
  }, 60_000)
})
