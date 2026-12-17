import { Markdown } from '../../lib/markdown.tsx'
import type { QuizQuestion } from '../../lib/types.ts'
import { IconCheck, IconClose } from '../icons.tsx'
import { useI18n } from '../../lib/i18n_context.tsx'

/** Décalage entre l'entrée de deux réponses. */
export const ENTER_DELAY_MS = 70

/** Correction affichée sur les réponses (après « Valider »). */
export interface Checked {
  optionId: number
  correct: boolean
  correctOptionId: number
}

function optionClass(optionId: number, selected: number | null, checked: Checked | null): string {
  const base =
    'flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-lg ' +
    'transition-colors disabled:cursor-default'
  if (checked) {
    if (optionId === checked.correctOptionId) {
      let motion = ''
      if (checked.correct) {
        motion = 'answer-bounce'
      }
      return `${base} border-success bg-surface font-bold ${motion}`
    }
    if (optionId === checked.optionId) {
      return `${base} answer-shake border-error bg-surface`
    }
    return `${base} border-border bg-surface opacity-60`
  }
  // Avant la correction : les réponses entrent l'une après l'autre.
  if (optionId === selected) {
    return `${base} answer-enter border-primary bg-surface-2 font-bold`
  }
  return `${base} answer-enter border-border bg-surface`
}

/**
 * Une question du QCM : la consigne en grand titre, la question, puis les
 * réponses en grandes cartes.
 * Après la correction, la bonne réponse est entourée en vert (avec une
 * coche), la réponse fausse choisie en rouge (avec une croix).
 */
export function QuestionView({
  question,
  selected,
  checked,
  onSelect,
}: {
  question: QuizQuestion
  selected: number | null
  checked: Checked | null
  onSelect: (optionId: number) => void
}) {
  const { t } = useI18n()
  const options = []
  let position = 0
  for (const option of question.options) {
    // Décalage d'entrée : seulement avant la correction (pas pour le rebond ou la secousse).
    let enterDelay = undefined
    if (checked === null) {
      enterDelay = { animationDelay: `${position * ENTER_DELAY_MS}ms` }
    }
    let mark = null
    if (checked && option.id === checked.correctOptionId) {
      mark = <IconCheck className="size-6 shrink-0 text-success" />
    } else if (checked && option.id === checked.optionId) {
      mark = <IconClose className="size-6 shrink-0 text-error" />
    }
    options.push(
      <li key={option.id}>
        <button
          type="button"
          aria-pressed={option.id === selected}
          disabled={checked !== null}
          onClick={() => onSelect(option.id)}
          className={optionClass(option.id, selected, checked)}
          style={enterDelay}
        >
          <span className="min-w-0 flex-1">
            <Markdown text={option.label} />
          </span>
          {mark}
        </button>
      </li>
    )
    position++
  }
  return (
    <div className="flex flex-col gap-5">
      <p className="text-2xl font-bold md:text-3xl">{t('lesson.choose')}</p>
      <h2 className="text-lg leading-snug font-bold">
        <Markdown text={question.question} />
      </h2>
      <ul aria-label={t('lesson.answers')} className="flex flex-col gap-3">
        {options}
      </ul>
    </div>
  )
}
