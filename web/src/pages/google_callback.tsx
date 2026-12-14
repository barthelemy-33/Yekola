import { useEffect, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { isMessageKey } from '../lib/i18n.ts'
import { homeFor, PATHS } from '../lib/redirects.ts'
import { AuthLayout } from '../components/auth_layout.tsx'
import { Alert } from '../components/alert.tsx'
import { SkeletonCard } from '../components/skeleton.tsx'
import type { SettingsState } from './settings.tsx'

/**
 * Retour de Google : l'API redirige ici avec
 * ?intent=login|link&status=ok, ou &status=error&code=E_GOOGLE_…
 * Succès : on relit la session, puis on va à l'onboarding ou au cours
 * (« Relier » depuis les réglages : retour aux réglages).
 */
export default function GoogleCallback() {
  const { t } = useI18n()
  const { user, refresh } = useAuth()
  const [params] = useSearchParams()
  const ok = params.get('status') === 'ok'
  const linking = params.get('intent') === 'link'
  const [refreshed, setRefreshed] = useState(false)

  useEffect(() => {
    if (!ok) {
      return
    }
    let active = true
    void refresh().then(() => {
      if (active) {
        setRefreshed(true)
      }
    })
    return () => {
      active = false
    }
  }, [ok, refresh])

  if (ok && !refreshed) {
    return (
      <AuthLayout title={t('google.loading')}>
        <SkeletonCard label={t('google.loading')} lines={2} />
      </AuthLayout>
    )
  }
  if (ok && user && linking) {
    const state: SettingsState = { googleLinked: true }
    return <Navigate to={PATHS.settings} replace state={state} />
  }
  if (ok && user) {
    return <Navigate to={homeFor(user)} replace />
  }

  // Erreur renvoyée par l'API (ou succès sans session : message général).
  const key = `google.${params.get('code') ?? ''}`
  let message = t('error.text')
  if (isMessageKey(key)) {
    message = t(key)
  }
  let back: string = PATHS.login
  if (user) {
    back = homeFor(user)
  }
  if (user && linking) {
    back = PATHS.settings
  }
  return (
    <AuthLayout title={t('google.error_title')}>
      <Alert>{message}</Alert>
      <Link
        to={back}
        className="flex min-h-12 items-center justify-center rounded-xl bg-primary px-5 text-button font-bold text-on-primary"
      >
        {t('google.back')}
      </Link>
    </AuthLayout>
  )
}
