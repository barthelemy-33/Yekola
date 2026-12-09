/**
 * Textes de l'interface en français (langue de référence).
 * Les clés de en.ts doivent être exactement les mêmes : sinon, TypeScript refuse.
 */
export const fr = {
  'app.name': 'Yekola',
  'app.tagline': 'Apprends le numérique, pas à pas.',

  'common.retry': 'Réessayer',
  'common.loading': 'Chargement…',
  'common.sending': 'Envoi en cours…',
  'common.back_home': "Retour à l'accueil",

  'loading.page': 'Chargement de la page',

  'offline.title': 'Pas de connexion',
  'offline.text': 'Vérifie ta connexion internet, puis réessaie.',

  'home.start': 'Commencer',
  'home.login': "J'ai déjà un compte",

  'login.title': 'Connexion',
  'login.soon': 'La connexion arrive bientôt.',

  'not_found.title': 'Page introuvable',
  'not_found.text': "Cette page n'existe pas ou a été déplacée.",

  'error.title': 'Oups, un problème',
  'error.text': "Quelque chose s'est mal passé. Réessaie dans un instant.",

  'settings.theme': 'Thème',
  'settings.theme.light': 'Clair',
  'settings.theme.dark': 'Sombre',
  'settings.theme.auto': 'Automatique',
  'settings.language': 'Langue',

  'demo.title': 'Démo (développement)',
  'demo.welcome': 'Bonjour {name}, tu as {count} leçons à faire.',
  'demo.api': "Appeler l'API",
  'demo.api_ok': 'API joignable, token CSRF reçu.',
} as const
