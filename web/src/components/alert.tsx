import type { ReactNode } from 'react'

type Tone = 'error' | 'success' | 'info'

const TONES: Record<Tone, string> = {
  error: 'border-error text-error',
  success: 'border-success text-success',
  info: 'border-border text-text',
}

/**
 * Message dans un cadre. Les erreurs sont annoncées tout de suite (role="alert"),
 * les autres poliment (role="status"). Rien n'est affiché sans contenu.
 */
export function Alert({ tone = 'error', children }: { tone?: Tone; children: ReactNode }) {
  if (!children) {
    return null
  }
  let role = 'status'
  if (tone === 'error') {
    role = 'alert'
  }
  return (
    <div
      role={role}
      className={`rounded-xl border-2 bg-surface px-4 py-3 font-semibold ${TONES[tone]}`}
    >
      {children}
    </div>
  )
}
