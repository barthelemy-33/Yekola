/**
 * Cercle qui tourne, en SVG. Décoratif : le bouton qui le contient porte
 * aria-busy. Il ne tourne plus si le téléphone demande moins de mouvement.
 */
export function Spinner({ className = 'size-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`spinner ${className}`}
      fill="none"
      aria-hidden="true"
      focusable="false"
      data-testid="spinner"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
