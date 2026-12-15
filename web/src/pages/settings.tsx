import { useState } from 'react'
import { useLocation } from 'react-router'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { Alert } from '../components/alert.tsx'
import { Button } from '../components/button.tsx'
import { AccountCards, MobileAccountCards, PageWithPanel } from '../components/side_panel.tsx'
import { AppearanceSection } from '../components/settings/appearance_section.tsx'
import { DeleteSection } from '../components/settings/delete_section.tsx'
import { EmailSection } from '../components/settings/email_section.tsx'
import { GoogleSection } from '../components/settings/google_section.tsx'
import { PasswordSection } from '../components/settings/password_section.tsx'
import { ProfileSection } from '../components/settings/profile_section.tsx'
import { SettingsCard } from '../components/settings/settings_card.tsx'
import { InstallSection } from '../components/install.tsx'

/** État reçu en arrivant ici (retour de Google après « Relier »). */
export interface SettingsState {
  googleLinked?: boolean
}

function LogoutCard() {
  const { t } = useI18n()
  const { logout } = useAuth()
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
    <SettingsCard id="settings-session" title={t('settings.session')}>
      <Alert>{error}</Alert>
      <Button variant="secondary" onClick={handleLogout} loading={leaving}>
        {t('common.logout')}
      </Button>
    </SettingsCard>
  )
}

/**
 * Réglages (F6) : profil, apparence, email, mot de passe, Google,
 * déconnexion, suppression du compte. Un invité n'a que l'apparence (et sa
 * carte « Crée ton profil »).
 */
export default function Settings() {
  const { t } = useI18n()
  const { user } = useAuth()
  const location = useLocation()
  const state = (location.state ?? {}) as SettingsState

  // Compte tout juste supprimé : la page part vers l'accueil
  if (!user) {
    return null
  }

  // Invité : pas d'email (ni compte à régler)
  if (user.email === null) {
    return (
      <PageWithPanel wide panel={<AccountCards streak={false} />}>
        <h1 className="text-3xl font-bold">{t('settings.title')}</h1>
        <MobileAccountCards />
        <AppearanceSection />
        <InstallSection />
      </PageWithPanel>
    )
  }

  return (
    <PageWithPanel wide panel={<AccountCards streak={false} />}>
      <h1 className="text-3xl font-bold">{t('settings.title')}</h1>
      <ProfileSection user={user} />
      <AppearanceSection />
      <InstallSection />
      <EmailSection user={{ ...user, email: user.email }} />
      <PasswordSection user={user} />
      <GoogleSection user={user} justLinked={state.googleLinked === true} />
      <LogoutCard />
      <DeleteSection user={user} />
    </PageWithPanel>
  )
}
