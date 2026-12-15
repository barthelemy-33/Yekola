import { useEffect } from 'react'
import { Outlet, useNavigation } from 'react-router'
import { hideSplash } from '../lib/splash.ts'
import { useAuth } from '../lib/auth_context.tsx'
import { TopProgress } from './top_progress.tsx'
import { NoConnection } from './no_connection.tsx'
import { OutdatedScreen, StatusBanner } from './app_status.tsx'
import { useAppStatus } from '../lib/app_status.ts'

/**
 * Cadre commun à toutes les pages. L'écran de démarrage reste affiché tant
 * qu'on ne sait pas si l'élève est connecté (pas de flash « visiteur »).
 */
export function RootLayout() {
  const navigation = useNavigation()
  const { status, refresh } = useAuth()
  const { outdated } = useAppStatus()

  useEffect(() => {
    if (status !== 'loading' || outdated) {
      hideSplash()
    }
  }, [status, outdated])

  // Front trop ancien pour l'API : « Nouvelle version disponible », rien d'autre
  if (outdated) {
    return <OutdatedScreen />
  }
  if (status === 'loading') {
    return null
  }
  if (status === 'error') {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center p-6">
        <NoConnection onRetry={refresh} />
      </main>
    )
  }
  return (
    <>
      <TopProgress active={navigation.state !== 'idle'} />
      <StatusBanner />
      <Outlet />
    </>
  )
}
