import type { User } from '../../lib/types.ts'
import { initialOf } from '../../lib/avatar.ts'
import { AvatarArt } from './avatar_art.tsx'

/**
 * Avatar d'un élève : son dessin s'il en a fait un, sinon l'initiale de son
 * nom dans un cercle (toujours le cas d'un invité, qui n'a pas d'avatar).
 */
export function UserAvatar({
  user,
  className = 'size-16 text-2xl',
}: {
  user: User
  className?: string
}) {
  if (user.avatar && !user.isGuest) {
    return <AvatarArt avatar={user.avatar} className={`shrink-0 ${className}`} />
  }
  return (
    <span
      aria-hidden="true"
      data-testid="avatar-initial"
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary font-bold text-white ${className}`}
    >
      {initialOf(user.fullName)}
    </span>
  )
}
