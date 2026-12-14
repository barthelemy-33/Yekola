import type { ReactNode } from 'react'

/** Une carte de la page Stats : titre et contenu (une région pour les lecteurs d'écran). */
export function StatsCard({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="flex min-w-0 flex-col gap-4 rounded-2xl border-2 border-border bg-surface p-5"
    >
      <h2 id={`${id}-title`} className="text-lg font-bold">
        {title}
      </h2>
      {children}
    </section>
  )
}

/** Un chiffre clé : le nombre en gros, son libellé dessous. */
export function Tile({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl bg-surface-2 p-3">
      <span className="text-2xl font-bold">{value}</span>
      <span className="text-sm text-muted">{label}</span>
    </div>
  )
}

/** Barre horizontale de 0 à 100 %, sous un libellé (décorative : le texte donne le chiffre). */
export function Meter({ percent }: { percent: number }) {
  return (
    <span
      className="block h-2.5 w-full overflow-hidden rounded-full bg-surface-2"
      aria-hidden="true"
    >
      <span className="block h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
    </span>
  )
}

/** Étiquette de langue d'un cours (FR, EN). */
export function LanguageTag({ language }: { language: string }) {
  return (
    <span className="rounded-md border border-border px-1.5 text-xs font-bold text-muted uppercase">
      {language}
    </span>
  )
}
