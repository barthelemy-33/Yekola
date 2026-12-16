import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { api } from '../lib/api.ts'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import type { MessageKey } from '../i18n/types.ts'
import type { Data, User } from '../lib/types.ts'
import { AVATAR_LAYERS, defaultAvatar, normalizeAvatar } from '../lib/avatar.ts'
import { PATHS } from '../lib/redirects.ts'
import { useSubmit } from '../lib/use_submit.ts'
import { Alert } from '../components/alert.tsx'
import { Button, buttonClass } from '../components/button.tsx'
import { AvatarArt } from '../components/avatar/avatar_art.tsx'

/** Un avatar où seule la couche `layer` change : l'aperçu d'un choix. */
function withChoice(avatar: number[], layer: number, choice: number) {
  const copy = [...avatar]
  copy[layer] = choice
  return copy
}

/**
 * Créateur d'avatar : un aperçu, puis une rangée de choix par couche (chaque
 * choix montre l'avatar avec ce choix). Vrais comptes seulement : un invité
 * est renvoyé vers son profil.
 */
export default function AvatarPage() {
  const { t } = useI18n()
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()
  const { submitting, error, fieldErrors, run } = useSubmit()
  let start = defaultAvatar()
  if (user && user.avatar) {
    start = normalizeAvatar(user.avatar)
  }
  const [avatar, setAvatar] = useState<number[]>(start)

  if (!user || user.isGuest) {
    return <Navigate to={PATHS.profile} replace />
  }

  async function save() {
    const ok = await run(async () => {
      const response = await api.put<Data<User>>('/account/avatar', { avatar })
      updateUser(response.data)
    })
    if (ok) {
      navigate(PATHS.profile)
    }
  }

  const layers = []
  let layer = 0
  for (const known of AVATAR_LAYERS) {
    const name = known.name
    const position = layer
    const choices = []
    for (let choice = 0; choice < known.choices; choice++) {
      const chosen = avatar[position] === choice
      let ring = 'border-border'
      if (chosen) {
        ring = 'border-primary'
      }
      choices.push(
        <li key={choice}>
          <button
            type="button"
            aria-pressed={chosen}
            aria-label={t(`avatar.${name}_${choice}` as MessageKey)}
            onClick={() => setAvatar(withChoice(avatar, position, choice))}
            className={`rounded-full border-4 p-0.5 ${ring}`}
          >
            <AvatarArt avatar={withChoice(avatar, position, choice)} className="size-14" />
          </button>
        </li>
      )
    }
    layers.push(
      <section key={name} className="flex flex-col gap-2" aria-labelledby={`avatar-${name}`}>
        <h2 id={`avatar-${name}`} className="font-bold">
          {t(`avatar.layer_${name}` as MessageKey)}
        </h2>
        <ul className="flex flex-wrap gap-2">{choices}</ul>
      </section>
    )
    layer += 1
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6 p-4">
      <h1 className="text-3xl font-bold">{t('avatar.title')}</h1>
      <AvatarArt avatar={avatar} className="mx-auto size-36" />
      <Alert>{error || fieldErrors.avatar}</Alert>
      {layers}
      <div className="flex flex-col gap-3">
        <Button onClick={save} loading={submitting}>
          {t('avatar.save')}
        </Button>
        <Link to={PATHS.profile} className={buttonClass('secondary')}>
          {t('common.back')}
        </Link>
      </div>
    </div>
  )
}
