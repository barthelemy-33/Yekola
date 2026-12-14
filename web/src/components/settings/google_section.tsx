import { useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../lib/api.ts'
import { useAuth } from '../../lib/auth_context.tsx'
import { useI18n } from '../../lib/i18n_context.tsx'
import { PATHS } from '../../lib/redirects.ts'
import type { Data, User } from '../../lib/types.ts'
import { useSubmit } from '../../lib/use_submit.ts'
import { Alert } from '../alert.tsx'
import { Button, buttonClass } from '../button.tsx'
import { SettingsCard } from './settings_card.tsx'

/** Départ vers Google pour relier le compte (navigation complète, pas un fetch). */
export const GOOGLE_LINK_URL = '/api/account/google/redirect'

/**
 * Google : relier (email vérifié seulement) ou délier (s'il reste un mot de
 * passe pour se connecter, sinon on l'explique).
 */
export function GoogleSection({ user, justLinked }: { user: User; justLinked: boolean }) {
  const { t } = useI18n()
  const { updateUser } = useAuth()
  const { submitting, error, run } = useSubmit()
  const [confirming, setConfirming] = useState(false)
  const [unlinked, setUnlinked] = useState(false)

  async function unlink() {
    const ok = await run(async () => {
      const response = await api.delete<Data<User>>('/account/google')
      updateUser(response.data)
    })
    if (ok) {
      setUnlinked(true)
    }
  }

  let notice = null
  if (justLinked && user.googleLinked) {
    notice = <Alert tone="success">{t('settings.google_linked')}</Alert>
  }
  if (unlinked && !user.googleLinked) {
    notice = <Alert tone="success">{t('settings.google_unlinked')}</Alert>
  }

  let action = (
    <Button variant="secondary" onClick={() => setConfirming(true)}>
      {t('settings.google_unlink')}
    </Button>
  )
  if (confirming) {
    action = (
      <div className="flex flex-col gap-3 rounded-xl border-2 border-border p-4">
        <p>{t('settings.google_unlink_confirm')}</p>
        <Button onClick={() => void unlink()} loading={submitting}>
          {t('settings.google_unlink_yes')}
        </Button>
        <Button variant="secondary" onClick={() => setConfirming(false)}>
          {t('common.cancel')}
        </Button>
      </div>
    )
  }

  // Relié avec un mot de passe : on peut délier
  let body = (
    <>
      <p className="font-bold">{t('settings.google_on')}</p>
      {action}
    </>
  )
  if (user.googleLinked && !user.hasPassword) {
    // Seul moyen de connexion : l'API refuserait (E_LAST_LOGIN_METHOD)
    body = (
      <>
        <p className="font-bold">{t('settings.google_on')}</p>
        <p className="text-sm text-muted">{t('settings.google_only_way')}</p>
      </>
    )
  } else if (!user.googleLinked && user.emailVerified) {
    body = (
      <>
        <p className="text-muted">{t('settings.google_off')}</p>
        <a href={GOOGLE_LINK_URL} className={buttonClass('secondary')}>
          {t('settings.google_link')}
        </a>
      </>
    )
  } else if (!user.googleLinked) {
    body = (
      <>
        <p className="text-muted">{t('settings.google_verify_first')}</p>
        <Link to={PATHS.verifyEmail} className="font-bold text-link underline">
          {t('banner.verify_action')}
        </Link>
      </>
    )
  }

  return (
    <SettingsCard id="settings-google" title={t('settings.google')}>
      {notice}
      <Alert>{error}</Alert>
      {body}
    </SettingsCard>
  )
}
