import { useState } from 'react'
import { useI18n } from '../lib/i18n_context.tsx'
import { Button } from './button.tsx'
import { NoConnectionArt } from './art/state_art.tsx'

/**
 * Bloc « Pas de connexion » avec « Réessayer ».
 * Si onRetry renvoie une promesse, le bouton tourne jusqu'à sa fin.
 */
export function NoConnection({ onRetry }: { onRetry: () => void | Promise<void> }) {
  const { t } = useI18n()
  const [retrying, setRetrying] = useState(false)

  async function handleRetry() {
    setRetrying(true)
    try {
      await onRetry()
    } catch {
      // Toujours pas de réseau : le bloc reste affiché, l'élève peut réessayer.
    } finally {
      setRetrying(false)
    }
  }

  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-2xl bg-surface p-6 text-center"
    >
      <NoConnectionArt className="w-full max-w-44" />
      <h2 className="text-xl font-bold">{t('offline.title')}</h2>
      <p className="text-muted">{t('offline.text')}</p>
      <Button onClick={handleRetry} loading={retrying}>
        {t('common.retry')}
      </Button>
    </div>
  )
}
