import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import reactHooks from 'eslint-plugin-react-hooks'
import unicorn from 'eslint-plugin-unicorn'
import globals from 'globals'

export default tseslint.config(
  { ignores: ['dist', 'dist-e2e', 'test-results', 'playwright-report'] },
  {
    files: ['**/*.{ts,tsx,js}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { 'react-hooks': reactHooks, unicorn },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Règles du projet (CLAUDE.md) : pas de ternaires, des boucles plutôt que reduce().
      'no-ternary': 'error',
      'unicorn/no-array-reduce': 'error',
    },
  }
)
