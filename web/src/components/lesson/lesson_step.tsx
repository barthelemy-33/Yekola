import { Markdown } from '../../lib/markdown.tsx'
import type { LessonStep } from '../../lib/types.ts'
import { CodeBlock } from './code_block.tsx'

/**
 * Une étape de leçon : texte court, puis l'exemple de code s'il y en a un.
 * Elle arrive en glissant depuis la droite (recréée à chaque étape).
 */
export function LessonStepView({ step }: { step: LessonStep }) {
  let code = null
  if (step.code) {
    code = <CodeBlock code={step.code} language={step.codeLanguage} />
  }
  return (
    <div className="step-enter flex flex-col gap-5">
      <p className="text-lg leading-relaxed">
        <Markdown text={step.content} />
      </p>
      {code}
    </div>
  )
}
