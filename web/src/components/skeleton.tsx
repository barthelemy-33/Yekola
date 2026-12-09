/**
 * Squelettes : blocs gris à la place du contenu pendant le chargement.
 * Ils sont cachés aux lecteurs d'écran ; le conteneur annonce le chargement.
 */
export function Skeleton({ className = 'h-4 w-full' }: { className?: string }) {
  return <span className={`skeleton ${className}`} aria-hidden="true" data-testid="skeleton" />
}

/** Quelques lignes de texte, la dernière plus courte. */
export function SkeletonText({ lines = 3 }: { lines?: number }) {
  const items = []
  for (let index = 0; index < lines; index++) {
    let width = 'w-full'
    if (index === lines - 1) {
      width = 'w-2/3'
    }
    items.push(<Skeleton key={index} className={`h-4 ${width}`} />)
  }
  return <span className="flex flex-col gap-2">{items}</span>
}

/** Bloc de chargement complet : squelettes + texte pour les lecteurs d'écran. */
export function SkeletonCard({ label, lines = 3 }: { label: string; lines?: number }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-surface p-5" role="status" aria-busy="true">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-6 w-1/2" />
      <SkeletonText lines={lines} />
    </div>
  )
}
