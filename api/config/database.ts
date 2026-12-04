import env from '#start/env'
import app from '@adonisjs/core/services/app'
import { defineConfig } from '@adonisjs/lucid'

const dbConfig = defineConfig({
  /**
   * Connexion utilisée par défaut pour toutes les requêtes.
   */
  connection: 'pg',

  connections: {
    pg: {
      client: 'pg',
      connection: {
        host: env.get('DB_HOST'),
        port: env.get('DB_PORT'),
        user: env.get('DB_USER'),
        password: env.get('DB_PASSWORD'),
        database: env.get('DB_DATABASE'),
      },
      pool: {
        /**
         * Les dates sont stockées en UTC (TZ=UTC). Sans ce réglage, PostgreSQL
         * utiliserait le fuseau du serveur (ex. Africa/Kinshasa) pour now() et
         * current_date, et décalerait les calculs par jour autour de minuit.
         */
        afterCreate: (connection: any, done: (error: Error | null, connection: any) => void) => {
          connection.query("SET TIME ZONE 'UTC'", (error: Error | null) => {
            done(error, connection)
          })
        },
      },
      migrations: {
        naturalSort: true,
        paths: ['database/migrations'],
      },
      schemaGeneration: {
        enabled: true,
        rulesPaths: ['./database/schema_rules.js'],
      },
      debug: app.inDev,
    },
  },
})

export default dbConfig
