import { useId, useRef, type ClipboardEvent, type KeyboardEvent } from 'react'
import { useI18n } from '../lib/i18n_context.tsx'

const LENGTH = 6

interface CodeInputProps {
  value: string
  onChange: (value: string) => void
  error?: string
  /** Appelé quand les 6 chiffres sont là (pour envoyer tout de suite). */
  onComplete?: (code: string) => void
}

function digitsOnly(text: string): string {
  return text.replace(/\D/g, '')
}

/**
 * Code à 6 chiffres en 6 cases, pensé pour le téléphone :
 * clavier numérique, remplissage automatique du code reçu par SMS/email
 * (one-time-code), collage du code entier, retour arrière vers la case d'avant.
 */
export function CodeInput({ value, onChange, error, onComplete }: CodeInputProps) {
  const { t } = useI18n()
  const id = useId()
  const refs = useRef<(HTMLInputElement | null)[]>([])

  function focus(index: number) {
    const input = refs.current[Math.min(Math.max(index, 0), LENGTH - 1)]
    if (input) {
      input.focus()
      input.select()
    }
  }

  /** Place des chiffres à partir de la case `start` (frappe, collage ou remplissage auto). */
  function fill(start: number, typed: string) {
    const digits = digitsOnly(typed)
    if (digits === '') {
      return
    }
    const chars = value.padEnd(LENGTH, ' ').split('')
    let index = start
    for (const digit of digits) {
      if (index >= LENGTH) {
        break
      }
      chars[index] = digit
      index++
    }
    const next = chars.join('').replace(/ +$/, '')
    onChange(next)
    focus(index)
    if (onComplete && digitsOnly(next).length === LENGTH) {
      onComplete(next)
    }
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace') {
      event.preventDefault()
      const chars = value.padEnd(LENGTH, ' ').split('')
      let target = index
      if (chars[index] === ' ' || chars[index] === undefined) {
        target = index - 1
      }
      if (target < 0) {
        return
      }
      chars[target] = ' '
      onChange(chars.join('').replace(/ +$/, ''))
      focus(target)
    } else if (event.key === 'ArrowLeft') {
      focus(index - 1)
    } else if (event.key === 'ArrowRight') {
      focus(index + 1)
    }
  }

  function handlePaste(index: number, event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault()
    fill(index, event.clipboardData.getData('text'))
  }

  const boxes = []
  for (let index = 0; index < LENGTH; index++) {
    let autoComplete = 'off'
    if (index === 0) {
      autoComplete = 'one-time-code'
    }
    let char = value.charAt(index)
    if (char === ' ') {
      char = ''
    }
    let border = 'border-border'
    if (error) {
      border = 'border-error'
    }
    boxes.push(
      <input
        key={index}
        ref={(element) => {
          refs.current[index] = element
        }}
        value={char}
        onChange={(event) => fill(index, event.target.value)}
        onKeyDown={(event) => handleKeyDown(index, event)}
        onPaste={(event) => handlePaste(index, event)}
        onFocus={(event) => event.target.select()}
        inputMode="numeric"
        autoComplete={autoComplete}
        maxLength={LENGTH}
        aria-label={t('code.digit', { n: index + 1 })}
        aria-invalid={Boolean(error)}
        className={`h-14 w-11 rounded-xl border-2 bg-surface text-center text-2xl font-bold focus:border-primary focus:outline-none ${border}`}
      />
    )
  }

  let errorNode = null
  if (error) {
    errorNode = (
      <p id={`${id}-error`} className="text-sm font-semibold text-error">
        {error}
      </p>
    )
  }
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 font-semibold">{t('code.label')}</legend>
      <div className="flex justify-between gap-2">{boxes}</div>
      {errorNode}
    </fieldset>
  )
}
