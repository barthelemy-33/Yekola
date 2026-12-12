import { Link } from 'react-router'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { PATHS } from '../lib/redirects.ts'
import { IconMail } from './icons.tsx'

/** Bandeau « Vérifie ton email » : rien ne bloque, il rappelle seulement. */
export function EmailBanner() {
  const { user } = useAuth()
  const { t } = useI18n()
  // Invité : pas d'email (sa carte invité le remplace)
  if (!user || user.emailVerified || user.isGuest) {
    return null
  }
  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-xl border-2 border-accent bg-surface px-4 py-3"
    >
      <IconMail className="size-6 shrink-0 text-link" />
      <p className="flex-1 text-sm">{t('banner.verify')}</p>
      <Link to={PATHS.verifyEmail} className="font-bold text-link underline">
        {t('banner.verify_action')}
      </Link>
    </div>
  )
}
