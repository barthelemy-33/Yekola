import { useState } from 'react'
import { useI18n } from '../lib/i18n_context.tsx'
import { INSTALL_CARD_KEY, promptInstall, useInstallState } from '../lib/install.ts'
import { Button } from './button.tsx'
import { SettingsCard } from './settings/settings_card.tsx'

/** Bouton (Android, Chrome) ou explication (iPhone) ; rien si le navigateur ne sait pas. */
export function InstallAction() {
  const { t } = useI18n()
  const state = useInstallState()
  if (state === 'available') {
    return <Button onClick={() => void promptInstall()}>{t('install.button')}</Button>
  }
  if (state === 'ios') {
    return <p className="font-semibold">{t('install.ios')}</p>
  }
  if (state === 'installed') {
    return <p className="font-semibold text-success">{t('install.done')}</p>
  }
  return null
}

/** Réglages : « Installer l'app » (caché si le navigateur ne sait pas installer). */
export function InstallSection() {
  const { t } = useI18n()
  const state = useInstallState()
  if (state === 'unavailable') {
    return null
  }
  let text = null
  if (state !== 'installed') {
    text = <p className="text-muted">{t('install.text')}</p>
  }
  return (
    <SettingsCard id="settings-install" title={t('install.title')}>
      {text}
      <InstallAction />
    </SettingsCard>
  )
}

function alreadyOffered(): boolean {
  try {
    return localStorage.getItem(INSTALL_CARD_KEY) !== null
  } catch {
    return true
  }
}

function rememberOffered() {
  try {
    localStorage.setItem(INSTALL_CARD_KEY, 'vue')
  } catch {
    // Stockage indisponible : la carte pourra revenir, sans gravité
  }
}

/**
 * Fin de leçon réussie : « Installe Yekola sur ton téléphone », une seule
 * fois par appareil (gardé dès qu'elle s'affiche). Seulement si l'app peut
 * être installée et ne l'est pas encore.
 */
export function InstallCard() {
  const { t } = useI18n()
  const state = useInstallState()
  // Décidé une fois, à l'affichage de l'écran de fin
  const [shown] = useState(() => {
    if (alreadyOffered()) {
      return false
    }
    if (state !== 'available' && state !== 'ios') {
      return false
    }
    rememberOffered()
    return true
  })
  const [closed, setClosed] = useState(false)
  if (!shown || closed || state === 'installed') {
    return null
  }
  return (
    <section
      aria-labelledby="install-card-title"
      className="flex flex-col gap-3 rounded-2xl border-2 border-border bg-surface p-5 text-left"
    >
      <h2 id="install-card-title" className="text-lg font-bold">
        {t('install.card_title')}
      </h2>
      <p className="text-muted">{t('install.text')}</p>
      <InstallAction />
      <Button variant="secondary" onClick={() => setClosed(true)}>
        {t('install.later')}
      </Button>
    </section>
  )
}
