import { useI18n } from '../lib/i18n_context.tsx'
import { reloadApp, useAppStatus } from '../lib/app_status.ts'
import { Button } from './button.tsx'
import { Logo } from './logo.tsx'

/** « 14 déc., 15:20 » : quand la copie a été gardée. */
function savedAt(date: string, locale: string): string | null {
  const value = new Date(date)
  if (Number.isNaN(value.getTime())) {
    return null
  }
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(value)
}

/**
 * Bandeaux en haut de l'écran, par-dessus la page :
 * - « Hors ligne · données du … » quand l'app relit des copies ;
 * - « Nouvelle version disponible » avec « Recharger » (jamais forcé :
 *   l'élève finit sa leçon d'abord s'il le veut).
 */
export function StatusBanner() {
  const { t, locale } = useI18n()
  const { offline, updateReady } = useAppStatus()

  const items = []
  if (offline) {
    let text = t('offline.banner')
    if (offline.since) {
      const date = savedAt(offline.since, locale)
      if (date) {
        text = t('offline.banner_since', { date })
      }
    }
    items.push(
      <p
        key="offline"
        role="status"
        className="rounded-full bg-text px-4 py-1.5 text-sm font-semibold text-bg shadow"
      >
        {text}
      </p>
    )
  }
  if (updateReady) {
    items.push(
      <div
        key="update"
        role="status"
        className="flex items-center gap-3 rounded-full bg-text py-1 pr-1 pl-4 text-sm font-semibold text-bg shadow"
      >
        <span>{t('update.available')}</span>
        <button
          type="button"
          onClick={reloadApp}
          className="min-h-9 rounded-full bg-primary px-3 font-bold text-white"
        >
          {t('update.reload')}
        </button>
      </div>
    )
  }
  if (items.length === 0) {
    return null
  }
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(0.5rem+env(safe-area-inset-top))] z-50 flex flex-col items-center gap-2 px-4 [&>*]:pointer-events-auto">
      {items}
    </div>
  )
}

/**
 * L'API refuse ce front (trop ancien, l'app installée n'a pas été mise à
 * jour) : un seul message clair à la place d'erreurs incompréhensibles.
 */
export function OutdatedScreen() {
  const { t } = useI18n()
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <Logo className="h-10" />
      <h1 className="text-2xl font-bold">{t('update.outdated_title')}</h1>
      <p className="text-muted">{t('update.outdated_text')}</p>
      <Button onClick={reloadApp}>{t('update.reload')}</Button>
    </main>
  )
}
