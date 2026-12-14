import type { ReactNode } from 'react'

/** Une section des réglages : titre et contenu, dans une carte. */
export function SettingsCard({
  id,
  title,
  danger = false,
  children,
}: {
  id: string
  title: string
  /** Zone sensible (suppression du compte) : bordure rouge. */
  danger?: boolean
  children: ReactNode
}) {
  let border = 'border-border'
  if (danger) {
    border = 'border-error'
  }
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={`flex flex-col gap-4 rounded-2xl border-2 ${border} bg-surface p-5`}
    >
      <h2 id={`${id}-title`} className="text-lg font-bold">
        {title}
      </h2>
      {children}
    </section>
  )
}
