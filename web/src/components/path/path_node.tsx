import type { Ref } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../lib/auth_context.tsx'
import { useI18n } from '../../lib/i18n_context.tsx'
import { needsAccount, nodeKindLabel, nodeName, type PathNode } from '../../lib/course_path.ts'
import { exercisePath, lessonPath, PATHS } from '../../lib/redirects.ts'
import { Button, buttonClass } from '../button.tsx'
import { VisitorCard } from '../side_panel.tsx'
import { IconBook, IconCheck, IconFlag, IconLock, IconStar } from '../icons.tsx'
import { LightBurst } from '../lesson/effects.tsx'

function NodeIcon({ node, account }: { node: PathNode; account: boolean }) {
  const size = 'size-8'
  if (node.state === 'completed') {
    return <IconCheck className={size} />
  }
  if (node.state === 'locked' || account) {
    return <IconLock className={size} />
  }
  if (node.kind === 'exercise') {
    return <IconFlag className={size} />
  }
  if (node.kind === 'intro' || node.kind === 'rappel') {
    return <IconBook className={size} />
  }
  return <IconStar className={size} />
}

function nodeClass(node: PathNode, account: boolean): string {
  let shape = 'size-16 rounded-full'
  if (node.kind === 'exercise') {
    shape = 'h-16 w-24 rounded-2xl'
  }
  if (node.state === 'next') {
    shape = 'size-20 rounded-full'
    if (node.kind === 'exercise') {
      shape = 'h-20 w-28 rounded-2xl'
    }
  }
  let state = ''
  if (node.state === 'locked') {
    state = 'path-node-locked'
  }
  if (node.state === 'next') {
    state = 'path-node-next'
  }
  // Cadenas « compte » (invité) : gris, sans anneau ni onde
  if (account) {
    state = 'path-node-locked'
  }
  return `path-node relative grid place-items-center ${shape} ${state}`
}

interface NodeCardProps {
  node: PathNode
  id: string
  preview: boolean
  enrolling: boolean
  onEnroll: () => void
}

/** Action de la carte d'un nœud, selon qui regarde et l'état du nœud. */
function NodeAction({ node, preview, enrolling, onEnroll }: Omit<NodeCardProps, 'id'>) {
  const { t } = useI18n()
  const { user } = useAuth()
  if (!user) {
    return <VisitorCard />
  }
  if (needsAccount(node, user)) {
    let message = t('path.account_lesson')
    if (node.type === 'exercise') {
      message = t('path.account_test')
    }
    return (
      <>
        <p className="text-muted">{message}</p>
        <Link to={PATHS.signup} className={buttonClass('primary')}>
          {t('guest.signup')}
        </Link>
        <Link to={PATHS.login} className={buttonClass('secondary')}>
          {t('home.login')}
        </Link>
      </>
    )
  }
  if (preview) {
    return (
      <Button onClick={onEnroll} loading={enrolling}>
        {t('path.enroll')}
      </Button>
    )
  }
  if (node.state === 'locked') {
    let message = t('path.locked_lesson')
    if (node.type === 'exercise') {
      message = t('path.locked_level')
    }
    return <p className="text-muted">{message}</p>
  }
  if (node.type === 'exercise') {
    let label = t('path.action.test')
    if (node.state === 'completed') {
      label = t('path.action.retest')
    }
    return (
      <Link to={exercisePath(node.id)} className={buttonClass('primary')}>
        {label}
      </Link>
    )
  }
  let label = t('path.action.start')
  if (node.started) {
    label = t('path.action.continue')
  }
  let variant: 'primary' | 'secondary' = 'primary'
  if (node.state === 'completed') {
    label = t('path.action.review')
    variant = 'secondary'
  }
  return (
    <Link to={lessonPath(node.id)} className={buttonClass(variant)}>
      {label}
    </Link>
  )
}

function NodeCard({ node, id, ...rest }: NodeCardProps) {
  const { t } = useI18n()
  let steps = null
  if (node.stepsCount > 0) {
    steps = <p className="text-muted">{t('path.steps', { count: node.stepsCount })}</p>
  }
  return (
    <div
      id={id}
      // Centrée sur l'écran, quel que soit le décalage du nœud.
      style={{ transform: `translateX(${-node.offset}px)` }}
      className="mt-4 flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-3 rounded-2xl border-2 border-border bg-surface p-4 text-center shadow-sm"
    >
      <p className="text-sm font-bold text-muted uppercase">{nodeKindLabel(node, t)}</p>
      <p className="text-lg font-bold">{node.title}</p>
      {steps}
      <NodeAction node={node} {...rest} />
    </div>
  )
}

interface PathNodeItemProps {
  node: PathNode
  expanded: boolean
  onToggle: () => void
  preview: boolean
  enrolling: boolean
  onEnroll: () => void
  /** Posé sur la prochaine leçon : le chemin défile jusqu'à elle. */
  nodeRef?: Ref<HTMLButtonElement>
  /** Leçon tout juste réussie : éclat de lumière autour du nœud. */
  celebrate?: boolean
  /** Leçon tout juste débloquée : son cadenas s'ouvre puis s'efface. */
  unlocking?: boolean
}

/**
 * Cadenas posé sur le nœud tout juste débloqué : l'anse se lève, puis le
 * cadenas s'efface et laisse voir le nœud. Invisible sans animation
 * (moins de mouvement demandé) : le nœud est simplement ouvert.
 */
function UnlockingLock() {
  return (
    <span className="path-unlock" aria-hidden="true" data-testid="unlocking">
      <svg
        viewBox="0 0 24 24"
        className="size-8"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="5" y="10.5" width="14" height="10" rx="2" />
        <path className="path-unlock-shackle" d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      </svg>
    </span>
  )
}

/** Un nœud du chemin : bulle éventuelle, bouton rond, carte au toucher. */
export function PathNodeItem({
  node,
  expanded,
  onToggle,
  nodeRef,
  celebrate = false,
  unlocking = false,
  ...cardProps
}: PathNodeItemProps) {
  const { t } = useI18n()
  const { user } = useAuth()
  const cardId = `card-${node.key}`
  const account = needsAccount(node, user)
  let name = nodeName(node, t)
  if (account) {
    name = `${name}, ${t('path.account_needed')}`
  }

  let bubble = null
  if (node.bubble && !account) {
    let text = t('path.bubble.start')
    if (node.bubble === 'continue') {
      text = t('path.bubble.continue')
    }
    if (node.bubble === 'test') {
      text = t('path.bubble.test')
    }
    bubble = (
      <span
        aria-hidden="true"
        className="path-bubble mb-3 rounded-xl border-2 border-border bg-surface px-3 py-1.5 text-sm font-bold text-primary uppercase"
      >
        {text}
      </span>
    )
  }

  let burst = null
  if (celebrate) {
    burst = <LightBurst />
  }

  let lock = null
  if (unlocking) {
    lock = <UnlockingLock />
  }

  let card = null
  if (expanded) {
    card = <NodeCard node={node} id={cardId} {...cardProps} />
  }

  return (
    <li
      className="flex flex-col items-center"
      style={{ transform: `translateX(${node.offset}px)` }}
      data-state={node.state}
    >
      {bubble}
      <span className="relative grid place-items-center">
        {burst}
        <button
          ref={nodeRef}
          type="button"
          aria-label={name}
          aria-expanded={expanded}
          aria-controls={cardId}
          onClick={onToggle}
          className={nodeClass(node, account)}
        >
          <NodeIcon node={node} account={account} />
          {lock}
        </button>
      </span>
      {card}
    </li>
  )
}
