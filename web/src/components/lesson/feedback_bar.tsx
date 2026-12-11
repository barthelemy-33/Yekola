import { useState } from 'react'
import type { MessageKey } from '../../i18n/types.ts'
import { useI18n } from '../../lib/i18n_context.tsx'
import { Markdown } from '../../lib/markdown.tsx'
import { Button } from '../button.tsx'
import { IconCheck, IconClose } from '../icons.tsx'

const CORRECT: MessageKey[] = [
  'lesson.correct.0',
  'lesson.correct.1',
  'lesson.correct.2',
  'lesson.correct.3',
]
const WRONG: MessageKey[] = ['lesson.wrong.0', 'lesson.wrong.1', 'lesson.wrong.2', 'lesson.wrong.3']

/** Message varié : il change d'une réponse à l'autre. */
export function feedbackMessage(correct: boolean, count: number): MessageKey {
  let list = WRONG
  if (correct) {
    list = CORRECT
  }
  return list[count % list.length] ?? list[0] ?? 'lesson.correct.0'
}

/**
 * Barre de retour après une réponse, en bas, à portée de pouce : verte et
 * coche si c'est juste, rouge et croix si c'est faux (la couleur n'est jamais
 * le seul signe). Si c'est faux, la bonne réponse est donnée. « Explique ma
 * réponse » ouvre l'explication. Annoncée aux lecteurs d'écran.
 */
export function FeedbackBar({
  correct,
  count,
  correctLabel,
  explanation,
  onContinue,
}: {
  correct: boolean
  count: number
  correctLabel: string
  explanation: string | null
  onContinue: () => void
}) {
  const { t } = useI18n()
  const [explained, setExplained] = useState(false)

  let tone = 'border-error text-error'
  let icon = <IconClose className="size-7 shrink-0" />
  let answer = null
  if (correct) {
    tone = 'border-success text-success'
    icon = <IconCheck className="size-7 shrink-0" />
  } else {
    answer = (
      <p className="text-text">
        <Markdown text={t('lesson.correct_answer', { answer: correctLabel })} />
      </p>
    )
  }

  let explainButton = null
  let explainText = null
  if (explanation) {
    let label = t('lesson.explain')
    if (explained) {
      label = t('lesson.hide_explain')
      explainText = (
        <p className="text-text">
          <Markdown text={explanation} />
        </p>
      )
    }
    explainButton = (
      <button
        type="button"
        aria-expanded={explained}
        onClick={() => setExplained(!explained)}
        className="self-start font-bold text-link underline"
      >
        {label}
      </button>
    )
  }

  return (
    <div
      role="status"
      className={`feedback-bar flex flex-col gap-3 border-t-4 bg-surface px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] ${tone}`}
    >
      <p className="flex items-center gap-2 text-xl font-bold">
        {icon}
        {t(feedbackMessage(correct, count))}
      </p>
      {answer}
      {explainButton}
      {explainText}
      <Button onClick={onContinue} className="w-full">
        {t('common.continue')}
      </Button>
    </div>
  )
}
