import type { Messages } from './types.ts'

/** Interface texts in English. Same keys as fr.ts. */
export const en: Messages = {
  'app.name': 'Yekola',
  'app.tagline': 'Learn digital skills, step by step.',

  'common.retry': 'Try again',
  'common.loading': 'Loading…',
  'common.sending': 'Sending…',
  'common.back_home': 'Back to home',

  'loading.page': 'Loading page',

  'offline.title': 'No connection',
  'offline.text': 'Check your internet connection, then try again.',

  'home.start': 'Get started',
  'home.login': 'I already have an account',

  'login.title': 'Log in',
  'login.soon': 'Log in is coming soon.',

  'not_found.title': 'Page not found',
  'not_found.text': 'This page does not exist or has moved.',

  'error.title': 'Oops, something went wrong',
  'error.text': 'Something went wrong. Try again in a moment.',

  'settings.theme': 'Theme',
  'settings.theme.light': 'Light',
  'settings.theme.dark': 'Dark',
  'settings.theme.auto': 'Automatic',
  'settings.language': 'Language',

  'demo.title': 'Demo (development)',
  'demo.welcome': 'Hello {name}, you have {count} lessons to do.',
  'demo.api': 'Call the API',
  'demo.api_ok': 'API reachable, CSRF token received.',
}
