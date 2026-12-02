/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
*/

import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'
import { controllers } from '#generated/controllers'
import { authIpThrottle } from '#start/limiter'

router
  .group(() => {
    router.get('csrf-token', [controllers.Csrf, 'show']).as('csrf')

    router
      .group(() => {
        router.post('signup', [controllers.Auth, 'signup']).as('signup').use(authIpThrottle)
        router.post('login', [controllers.Auth, 'login']).as('login').use(authIpThrottle)

        router
          .group(() => {
            router.post('logout', [controllers.Auth, 'logout']).as('logout')
            router.get('me', [controllers.Auth, 'me']).as('me')
          })
          .use(middleware.auth())
      })
      .prefix('auth')
      .as('auth')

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
