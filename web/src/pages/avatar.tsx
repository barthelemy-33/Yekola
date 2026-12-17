import { useState, type KeyboardEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { api } from '../lib/api.ts'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import type { MessageKey } from '../i18n/types.ts'
import type { Data, User } from '../lib/types.ts'
import {
  AVATAR_LAYERS,
  AVATAR_TABS,
  defaultAvatar,
  layerIndex,
  normalizeAvatar,
  type AvatarLayer,
} from '../lib/avatar.ts'
import { PATHS } from '../lib/redirects.ts'
import { useSubmit } from '../lib/use_submit.ts'
import { Alert } from '../components/alert.tsx'
import { IconClose } from '../components/icons.tsx'
import { Spinner } from '../components/spinner.tsx'
import { AvatarArt, swatchOf } from '../components/avatar/avatar_art.tsx'
import { LayerIcon } from '../components/avatar/layer_icons.tsx'

/** Un avatar où seule la couche `layer` change : l'aperçu d'un choix. */
function withChoice(avatar: number[], layer: number, choice: number) {
  const copy = [...avatar]
  copy[layer] = choice
  return copy
}

/** Choix d'une couche : pastille de couleur (peau, fond) ou carte avec l'avatar. */
function ChoiceButton({
  layer,
  choice,
  label,
  chosen,
  preview,
  onPick,
}: {
  layer: AvatarLayer
  choice: number
  label: string
  chosen: boolean
  preview: number[]
  onPick: () => void
}) {
  let tone = 'border-border hover:border-muted'
  if (chosen) {
    tone = 'border-primary bg-surface-2'
  }
  const swatch = swatchOf(layer, choice)
  let content = <AvatarArt avatar={preview} className="size-full" />
  let size = 'aspect-square w-full p-2'
  if (swatch) {
    content = <span className="block size-full rounded-lg" style={{ backgroundColor: swatch }} />
    size = 'size-14 p-1.5'
  }
  return (
    <button
      type="button"
      aria-pressed={chosen}
      aria-label={label}
      title={label}
      onClick={onPick}
      className={`rounded-2xl border-2 transition-colors ${tone} ${size}`}
    >
      {content}
    </button>
  )
}

/**
 * Créateur d'avatar : en haut « Fermer » et « Terminé », un grand aperçu
 * vivant (il respire, cligne des yeux, saute à chaque choix), puis un onglet
 * par couche. Vrais comptes seulement : un invité est renvoyé vers son profil.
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
  const [tab, setTab] = useState(0)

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

  // Flèches gauche / droite entre les onglets (comportement d'une liste d'onglets)
  function handleTabKey(event: KeyboardEvent) {
    let next: number
    if (event.key === 'ArrowRight') {
      next = (tab + 1) % AVATAR_TABS.length
    } else if (event.key === 'ArrowLeft') {
      next = (tab - 1 + AVATAR_TABS.length) % AVATAR_TABS.length
    } else {
      return
    }
    event.preventDefault()
    setTab(next)
    document.getElementById(`avatar-tab-${next}`)?.focus()
  }

  const tabs = []
  let index = 0
  for (const known of AVATAR_TABS) {
    const position = index
    const selected = position === tab
    let tone = 'border-transparent text-muted'
    if (selected) {
      tone = 'border-primary text-primary'
    }
    let tabIndex = -1
    if (selected) {
      tabIndex = 0
    }
    tabs.push(
      <button
        key={known.name}
        id={`avatar-tab-${position}`}
        type="button"
        role="tab"
        aria-selected={selected}
        aria-controls="avatar-panel"
        aria-label={t(`avatar.layer_${known.name}` as MessageKey)}
        title={t(`avatar.layer_${known.name}` as MessageKey)}
        tabIndex={tabIndex}
        onClick={() => setTab(position)}
        className={`flex flex-1 justify-center border-b-4 py-3 ${tone}`}
      >
        <LayerIcon layer={known.name} className="size-7" />
      </button>
    )
    index += 1
  }

  // Onglet ouvert : une section par couche (la couleur d'abord, puis la forme)
  const current = AVATAR_TABS[tab] ?? AVATAR_TABS[0]
  const sections = []
  for (const layer of current?.layers ?? []) {
    const position = layerIndex(layer)
    const count = AVATAR_LAYERS[position]?.choices ?? 0
    const choices = []
    for (let choice = 0; choice < count; choice++) {
      const preview = withChoice(avatar, position, choice)
      choices.push(
        <li key={choice}>
          <ChoiceButton
            layer={layer}
            choice={choice}
            label={t(`avatar.${layer}_${choice}` as MessageKey)}
            chosen={avatar[position] === choice}
            preview={preview}
            onPick={() => setAvatar(preview)}
          />
        </li>
      )
    }
    let grid = 'grid grid-cols-3 gap-3'
    if (swatchOf(layer, 0)) {
      grid = 'flex flex-wrap gap-3'
    }
    sections.push(
      <section
        key={layer}
        aria-labelledby={`avatar-layer-${layer}`}
        className="flex flex-col gap-3"
      >
        <h2 id={`avatar-layer-${layer}`} className="text-lg font-bold">
          {t(`avatar.layer_${layer}` as MessageKey)}
        </h2>
        <ul className={grid}>{choices}</ul>
      </section>
    )
  }

  let done = <>{t('avatar.done')}</>
  if (submitting) {
    done = <Spinner className="size-5" />
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 pb-6">
      <header className="sticky top-0 z-30 -mx-4 grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-2 border-b-2 border-border bg-bg px-4 py-2">
        <Link
          to={PATHS.profile}
          aria-label={t('avatar.close')}
          className="flex size-11 items-center justify-center rounded-xl text-muted hover:bg-surface-2"
        >
          <IconClose className="size-6" />
        </Link>
        <h1 className="truncate text-center text-lg font-bold text-muted">{t('avatar.title')}</h1>
        <button
          type="button"
          onClick={save}
          disabled={submitting}
          className="flex min-h-11 items-center rounded-xl px-3 font-bold tracking-wide text-primary uppercase hover:bg-surface-2"
        >
          {done}
        </button>
      </header>
      <Alert>{error || fieldErrors.avatar}</Alert>
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
        <div className="overflow-hidden rounded-2xl border-2 border-border lg:sticky lg:top-20">
          <AvatarArt avatar={avatar} frame="banner" animated className="block h-auto w-full" />
        </div>
        <div className="flex flex-col rounded-2xl border-2 border-border bg-surface">
          <div
            role="tablist"
            aria-label={t('avatar.title')}
            className="flex border-b-2 border-border px-2"
            onKeyDown={handleTabKey}
          >
            {tabs}
          </div>
          <div
            id="avatar-panel"
            role="tabpanel"
            aria-labelledby={`avatar-tab-${tab}`}
            className="flex flex-col gap-6 p-4"
          >
            {sections}
          </div>
        </div>
      </div>
    </div>
  )
}
