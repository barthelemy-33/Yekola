import { useEffect } from 'react'
import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { useI18n } from '../lib/i18n_context.tsx'
import { hideSplash } from '../lib/splash.ts'
import { ApiError } from '../lib/api.ts'
import { NoConnection } from './no_connection.tsx'
import { ErrorArt } from './art/state_art.tsx'
import { NotFound } from '../pages/not_found.tsx'

/** Un morceau de l'app n'a pas pu être téléchargé : souvent, le réseau est coupé. */
function isNetworkFailure(error: unknown): boolean {
  if (error instanceof ApiError) {
    return error.isNetwork
  }
  if (error instanceof TypeError) {
    return /fetch|import|module/i.test(error.message)
  }
  return false
}

/** Page affichée quand une route échoue (404, réseau coupé, bug). */
export function RouteError() {
  const error = useRouteError()
  const { t } = useI18n()

  useEffect(() => {
    hideSplash()
  }, [])

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFound />
  }

  let content = (
    <div role="alert" className="flex flex-col items-center gap-3 text-center">
      <ErrorArt className="w-full max-w-56" />
      <h1 className="text-2xl font-bold">{t('error.title')}</h1>
      <p className="text-muted">{t('error.text')}</p>
      <Link to="/" className="font-semibold text-link underline">
        {t('common.back_home')}
      </Link>
    </div>
  )
  if (isNetworkFailure(error)) {
    content = <NoConnection onRetry={() => window.location.reload()} />
  }
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center p-6">{content}</main>
  )
}
