/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
*/

import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'
import { controllers } from '#generated/controllers'
import {
  authIpThrottle,
  exerciseIpThrottle,
  quizIpThrottle,
  quizUserThrottle,
  exerciseUserThrottle,
  forgotPasswordIpThrottle,
  resetPasswordIpThrottle,
  verificationSendIpThrottle,
  verificationSendUserThrottle,
  verifyEmailIpThrottle,
  changeEmailThrottle,
  confirmationCodeIpThrottle,
  confirmationCodeUserThrottle,
  guestHourlyIpThrottle,
  guestDailyIpThrottle,
} from '#start/limiter'

router
  .group(() => {
    router.get('csrf-token', [controllers.Csrf, 'show']).as('csrf')

    router
      .group(() => {
        router.post('signup', [controllers.Auth, 'signup']).as('signup').use(authIpThrottle)
        router.post('login', [controllers.Auth, 'login']).as('login').use(authIpThrottle)
        router
          .get('google/redirect', [controllers.Google, 'redirect'])
          .as('google.redirect')
          .use(authIpThrottle)
        router
          .get('google/callback', [controllers.Google, 'callback'])
          .as('google.callback')
          .use(authIpThrottle)
        router
          .post('password/forgot', [controllers.Passwords, 'forgot'])
          .as('password.forgot')
          .use(forgotPasswordIpThrottle)
        router
          .post('password/reset', [controllers.Passwords, 'reset'])
          .as('password.reset')
          .use(resetPasswordIpThrottle)

        router
          .group(() => {
            router.post('logout', [controllers.Auth, 'logout']).as('logout')
            router.get('me', [controllers.Auth, 'me']).as('me')
          })
          .use(middleware.auth({ guests: true }))
      })
      .prefix('auth')
      .as('auth')

    /**
     * Compte invité (parcours d'entrée) : « Continuer sur le navigateur ».
     * Les invités ne passent que par les routes marquées `auth({ guests: true })`.
     */
    router
      .post('guests', [controllers.Guests, 'store'])
      .as('guests.store')
      .use([guestHourlyIpThrottle, guestDailyIpThrottle])

    /**
     * Catalogue : visible sans compte (langue : locale de l'utilisateur
     * connecté, ou ?language=fr|en pour un visiteur)
     */
    router.get('courses', [controllers.Courses, 'index']).as('courses.index')
    router.get('courses/:slug', [controllers.Courses, 'show']).as('courses.show')
    router
      .post('courses/:slug/enroll', [controllers.Enrollments, 'store'])
      .as('courses.enroll')
      .use(middleware.auth({ guests: true }))

    /**
     * Contenu d'une leçon : connecté ET inscrit au cours.
     * Invités acceptés, dans la limite de 2 leçons au total (voir lesson_access).
     */
    router
      .get('lessons/:id', [controllers.Lessons, 'show'])
      .where('id', router.matchers.number())
      .as('lessons.show')
      .use(middleware.auth({ guests: true }))
    router
      .post('lessons/:id/quiz/start', [controllers.Lessons, 'startQuiz'])
      .where('id', router.matchers.number())
      .as('lessons.quiz.start')
      .use([middleware.auth({ guests: true }), quizIpThrottle, quizUserThrottle])
    router
      .post('lessons/:id/quiz/answer', [controllers.Lessons, 'answerQuiz'])
      .where('id', router.matchers.number())
      .as('lessons.quiz.answer')
      .use([middleware.auth({ guests: true }), quizIpThrottle, quizUserThrottle])

    /**
     * Exercice de fin de niveau : connecté, email vérifié, inscrit, niveau ouvert
     */
    router
      .get('exercises/:id', [controllers.Exercises, 'show'])
      .where('id', router.matchers.number())
      .as('exercises.show')
      .use([middleware.auth(), middleware.verifiedEmail()])
    router
      .post('exercises/:id/submit', [controllers.Exercises, 'submit'])
      .where('id', router.matchers.number())
      .as('exercises.submit')
      .use([
        middleware.auth(),
        middleware.verifiedEmail(),
        exerciseIpThrottle,
        exerciseUserThrottle,
      ])

    /**
     * Langue de l'interface et du catalogue : aussi pour un invité.
     * Hors du groupe `account` (dont le middleware refuse les invités).
     */
    router
      .put('account/locale', [controllers.Account, 'updateLocale'])
      .as('account.locale')
      .use(middleware.auth({ guests: true }))

    /**
     * Compte de l'utilisateur connecté (vrais comptes seulement)
     */
    router
      .group(() => {
        router.put('profile', [controllers.Account, 'updateProfile']).as('profile')
        router.put('avatar', [controllers.Account, 'updateAvatar']).as('avatar')
        router
          .put('email', [controllers.Account, 'updateEmail'])
          .as('email.update')
          .use(changeEmailThrottle)
        router.put('password', [controllers.Account, 'updatePassword']).as('password')
        router
          .post('confirmation-code', [controllers.Account, 'requestConfirmationCode'])
          .as('confirmationCode')
          .use([confirmationCodeIpThrottle, confirmationCodeUserThrottle])
        router.delete('/', [controllers.Account, 'destroy']).as('destroy')
        router
          .post('email/verification', [controllers.EmailVerifications, 'send'])
          .as('email.verification')
          .use([verificationSendIpThrottle, verificationSendUserThrottle])
        router
          .get('google/redirect', [controllers.Google, 'linkRedirect'])
          .as('google.redirect')
          .use(middleware.verifiedEmail())
        router.delete('google', [controllers.Google, 'unlink']).as('google.unlink')
        router
          .post('email/verify', [controllers.EmailVerifications, 'verify'])
          .as('email.verify')
          .use(verifyEmailIpThrottle)
      })
      .prefix('account')
      .as('account')
      .use(middleware.auth())

    /**
     * Onboarding : 4 questions facultatives (voir app/types/onboarding.ts)
     */
    router
      .group(() => {
        router.get('onboarding', [controllers.Onboarding, 'show']).as('onboarding.show')
        router.put('onboarding', [controllers.Onboarding, 'update']).as('onboarding.update')
      })
      .use(middleware.auth({ guests: true }))

    /**
     * Routes admin : `auth` d'abord (401 si non connecté),
     * puis `admin` (403 si connecté sans être admin).
     */
    router
      .group(() => {
        router.get('stats', [controllers.AdminStats, 'show']).as('stats')
      })
      .prefix('admin')
      .as('admin')
      .use([middleware.auth(), middleware.admin()])
  })
  .prefix('/api')
