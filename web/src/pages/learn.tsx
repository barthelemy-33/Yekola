import { useState } from 'react'
import { useAuth, useUser } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { Logo } from '../components/logo.tsx'
import { Button } from '../components/button.tsx'
import { Alert } from '../components/alert.tsx'
import { EmailBanner } from '../components/email_banner.tsx'

/** « Mon cours » provisoire : le vrai chemin arrive en F3. */
export default function Learn() {
  const { t } = useI18n()
  const { logout } = useAuth()
  const user = useUser()
  const [leaving, setLeaving] = useState(false)
  const [error, setError] = useState('')

  async function handleLogout() {
    setLeaving(true)
    setError('')
    try {
      await logout()
    } catch {
      setError(t('offline.text'))
      setLeaving(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-6 px-5 pt-6 pb-10">
      <header className="flex items-center justify-between">
        <Logo className="h-10" />
        <Button variant="secondary" onClick={handleLogout} loading={leaving}>
          {t('common.logout')}
        </Button>
      </header>
      <EmailBanner />
      <Alert>{error}</Alert>
      <h1 className="text-2xl font-bold">{t('learn.hello', { name: user.fullName })}</h1>
      <p className="text-muted">{t('learn.soon')}</p>
    </main>
  )
}
