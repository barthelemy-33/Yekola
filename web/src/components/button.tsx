import type { ButtonHTMLAttributes } from 'react'
import { Spinner } from './spinner.tsx'

type Variant = 'primary' | 'secondary'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  /** Envoi en cours : cercle qui tourne, bouton désactivé. */
  loading?: boolean
}

const BASE =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-button font-bold ' +
  'transition-[transform,background-color] active:translate-y-0.5 ' +
  'disabled:cursor-not-allowed disabled:opacity-60 disabled:active:translate-y-0'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-primary text-on-primary shadow-[0_3px_0_#0f5fae]',
  secondary: 'border-2 border-border bg-surface text-link',
}

/** Mêmes classes qu'un bouton, pour un lien qui en a l'air (Link). */
export function buttonClass(variant: Variant = 'primary', extra = ''): string {
  return `${BASE} ${VARIANTS[variant]} ${extra}`
}

export function Button({
  variant = 'primary',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  children,
  ...rest
}: ButtonProps) {
  let spinner = null
  if (loading) {
    spinner = <Spinner />
  }
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={buttonClass(variant, className)}
    >
      {spinner}
      <span>{children}</span>
    </button>
  )
}
