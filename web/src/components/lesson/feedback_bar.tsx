import { useState } from 'react'
import type { MessageKey } from '../../i18n/types.ts'
import { useI18n } from '../../lib/i18n_context.tsx'
import { Markdown } from '../../lib/markdown.tsx'
import { Button } from '../button.tsx'
import { IconClose } from '../icons.tsx'
import { COMBO_MIN, correctMessage } from '../../lib/combo.ts'
import { DrawnCheck, StarBurst } from './effects.tsx'

const WRONG: MessageKey[] = ['lesson.wrong.0', 'lesson.wrong.1', 'lesson.wrong.2', 'lesson.wrong.3']

/**
 * Message varié : il change d'une réponse à l'autre, et, pour une bonne
 * réponse, monte de niveau avec le combo (`streak`).
 */
export function feedbackMessage(correct: boolean, count: number, streak = 0): MessageKey {
  if (correct) {
    return correctMessage(streak, count)
  }
  return WRONG[count % WRONG.length] ?? 'lesson.wrong.0'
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
  streak,
  correctLabel,
  explanation,
  onContinue,
}: {
  correct: boolean
  count: number
  /** Bonnes réponses de suite, celle-ci comprise (0 si la réponse est fausse). */
  streak: number
  correctLabel: string
  explanation: string | null
  onContinue: () => void
}) {
  const { t } = useI18n()
  const [explained, setExplained] = useState(false)

  let tone = 'border-error text-error'
  let tint = 'bg-error/10'
  let icon = <IconClose className="size-8 shrink-0" />
  let answer = null
  let combo = null
  if (correct) {
    tone = 'border-success text-success'
    tint = 'bg-success/10'
    // Coche qui se dessine, avec une petite explosion d'étoiles
    icon = (
      <span className="relative inline-grid shrink-0 place-items-center">
        <StarBurst />
        <DrawnCheck className="size-8" />
      </span>
    )
    if (streak >= COMBO_MIN) {
      combo = (
        <span className="combo-badge rounded-full bg-accent px-3 py-1 text-sm font-bold text-on-accent">
          {t('lesson.combo.count', { n: streak })}
        </span>
      )
    }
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

  // Bonne réponse : la barre monte avec un rebond élastique.
  let motion = 'feedback-bar'
  if (correct) {
    motion = 'feedback-spring'
  }

  return (
    <div role="status" className={`${motion} border-t-4 bg-surface ${tone}`}>
      <div className={`pb-[calc(1rem+env(safe-area-inset-bottom))] ${tint}`}>
        {/* Grand écran : la pastille et le message à gauche, « Continuer » à droite */}
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-5 pt-4 md:flex-row md:items-center md:gap-6 md:px-6 md:py-5">
          <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-4">
            <span className="grid shrink-0 place-items-center rounded-full sm:size-16 sm:bg-surface">
              {icon}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <p className="text-xl font-bold">{t(feedbackMessage(correct, count, streak))}</p>
                {combo}
              </div>
              {answer}
              {explainButton}
              {explainText}
            </div>
          </div>
          <Button onClick={onContinue} className="w-full md:w-auto md:min-w-48">
            {t('common.continue')}
          </Button>
        </div>
      </div>
    </div>
  )
}
