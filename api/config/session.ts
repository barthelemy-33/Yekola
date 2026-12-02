import env from '#start/env'
import app from '@adonisjs/core/services/app'
import { defineConfig, stores } from '@adonisjs/session'

const sessionConfig = defineConfig({
  /**
   * Enable or disable session support globally.
   */
  enabled: true,

  /**
   * Cookie name storing the session identifier.
   */
  cookieName: 'yekola_session',

  /**
   * When set to true, the session id cookie will be deleted
   * once the user closes the browser.
   */
  clearWithBrowser: false,

  /**
   * Durée d'inactivité avant expiration de la session. Elle est renouvelée
   * à chaque requête : un utilisateur qui revient chaque jour reste connecté.
   */
  age: '7 days',

  /**
   * Configuration for session cookie and the
   * cookie store.
   */
  cookie: {
    /**
     * Restrict the cookie to a URL path. '/' means all routes.
     */
    path: '/',

    /**
     * Prevent JavaScript access to the cookie in the browser.
     */
    httpOnly: true,

    /**
     * Cookie envoyé uniquement en HTTPS en production.
     * La production doit tourner avec NODE_ENV=production.
     */
    secure: app.inProduction,

    /**
     * 'lax' plutôt que 'strict' : un lien vers Yekola ouvert depuis WhatsApp
     * ou un email garde la session. Les POST venant d'autres sites restent
     * bloqués, en plus de la protection CSRF.
     */
    sameSite: 'lax',
  },

  /**
   * The store to use. Make sure to validate the environment
   * variable in order to infer the store name without any
   * errors.
   */
  store: env.get('SESSION_DRIVER'),

  /**
   * List of configured stores. Refer documentation to see
   * list of available stores and their config.
   */
  stores: {
    /**
     * Store session data inside encrypted cookies.
     */
    cookie: stores.cookie(),

    /**
     * Store session data inside the configured database.
     */
    database: stores.database({ tableName: 'sessions' }),
  },
})

export default sessionConfig
