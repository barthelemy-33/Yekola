import { useEffect } from 'react'
import { Outlet, useNavigation } from 'react-router'
import { hideSplash } from '../lib/splash.ts'
import { TopProgress } from './top_progress.tsx'

/** Cadre commun à toutes les pages. Sa première apparition retire l'écran de démarrage. */
export function RootLayout() {
  const navigation = useNavigation()

  useEffect(() => {
    hideSplash()
  }, [])

  return (
    <>
      <TopProgress active={navigation.state !== 'idle'} />
      <Outlet />
    </>
  )
}
