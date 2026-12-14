import { useState, type FormEvent } from 'react'
import { api } from '../../lib/api.ts'
import { useAuth } from '../../lib/auth_context.tsx'
import { rememberDeletedNotice } from '../../lib/deleted_notice.ts'
import { clearAllDrafts } from '../../lib/exercises.ts'
import { useI18n } from '../../lib/i18n_context.tsx'
import type { User } from '../../lib/types.ts'
import { useSubmit } from '../../lib/use_submit.ts'
import { Alert } from '../alert.tsx'
import { Button } from '../button.tsx'
import { ConfirmIdentity, confirmation } from './confirm_identity.tsx'
import { SettingsCard } from './settings_card.tsx'

const DANGER =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-error ' +
  'bg-surface px-5 font-bold text-error disabled:opacity-60'

/**
 * Supprimer mon compte, en deux temps :
 * 1. ce qui sera perdu, et « Supprimer mon compte » ;
 * 2. le mot de passe (ou le code pour un compte Google), puis
 *    « Supprimer définitivement ».
 * Ensuite : brouillons de l'appareil effacés, retour à l'accueil.
 */
export function DeleteSection({ user }: { user: User }) {
  const { t } = useI18n()
  const { forget } = useAuth()
  const { submitting, fieldErrors, error, run } = useSubmit()
  const [confirming, setConfirming] = useState(false)
  const [secret, setSecret] = useState('')

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const ok = await run(async () => {
      await api.delete('/account', confirmation(user, secret))
    })
    if (ok) {
      clearAllDrafts(user.id)
      rememberDeletedNotice()
      // Le serveur a déjà fermé la session : retour à l'accueil, comme une déconnexion
      forget(true)
    }
  }

  let body = (
    <>
      <p className="text-muted">{t('settings.delete_intro')}</p>
      <button type="button" onClick={() => setConfirming(true)} className={DANGER}>
        {t('settings.delete')}
      </button>
    </>
  )
  if (confirming) {
    body = (
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <p className="font-bold">{t('settings.delete_warning')}</p>
        <ul className="list-disc pl-5 text-muted">
          <li>{t('settings.delete_lost_courses')}</li>
          <li>{t('settings.delete_lost_xp')}</li>
          <li>{t('settings.delete_lost_account')}</li>
        </ul>
        <Alert>{error}</Alert>
        <ConfirmIdentity
          user={user}
          action="delete_account"
          value={secret}
          onChange={setSecret}
          error={fieldErrors.password ?? fieldErrors.code}
        />
        <button type="submit" disabled={secret === '' || submitting} className={DANGER}>
          {t('settings.delete_final')}
        </button>
        <Button
          variant="secondary"
          onClick={() => {
            setConfirming(false)
            setSecret('')
          }}
        >
          {t('common.cancel')}
        </Button>
      </form>
    )
  }

  return (
    <SettingsCard id="settings-delete" title={t('settings.delete_title')} danger>
      {body}
    </SettingsCard>
  )
}
