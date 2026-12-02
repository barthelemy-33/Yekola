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
  })
  .prefix('/api')
