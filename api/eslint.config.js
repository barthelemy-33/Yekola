import { configApp } from '@adonisjs/eslint-config'

// Règle du projet (CLAUDE.md) : pas d'opérateurs ternaires.
export default configApp({
  rules: {
    'no-ternary': 'error',
  },
})
