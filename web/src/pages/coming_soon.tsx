import { Link, useLocation } from 'react-router'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { myCourseHref } from '../lib/my_course.ts'
import { buttonClass } from '../components/button.tsx'
import { IconBack } from '../components/icons.tsx'

/**
 * Leçon et exercice : « arrive bientôt » en attendant F4 et F5.
 * Ouverte aux visiteurs, comme le sera la première leçon. Pas de barre de
 * navigation ici : la leçon prend tout l'écran.
 */
export default function ComingSoon() {
  const { t } = useI18n()
  const { user } = useAuth()
  const { pathname } = useLocation()
  let title = t('lesson.soon_title')
  let text = t('lesson.soon_text')
  if (pathname.startsWith('/exercices/')) {
    title = t('exercise.soon_title')
    text = t('exercise.soon_text')
  }
  const back = myCourseHref(user)
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-6 px-5 pt-4 pb-10">
      <Link
        to={back}
        aria-label={t('lesson.back')}
        className="grid size-11 place-items-center rounded-xl text-muted"
      >
        <IconBack />
      </Link>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-muted">{text}</p>
        <Link to={back} className={buttonClass('primary')}>
          {t('lesson.back')}
        </Link>
      </div>
    </main>
  )
}
