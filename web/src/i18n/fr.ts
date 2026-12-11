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

  'common.continue': 'Continuer',
  'common.skip': 'Passer',
  'common.back': 'Retour',
  'common.or': 'ou',
  'common.logout': 'Déconnexion',
  'common.cancel': 'Annuler',

  'auth.full_name': 'Ton nom',
  'auth.email': 'Email',
  'auth.password': 'Mot de passe',
  'auth.password_hint': '8 caractères minimum.',
  'auth.show_password': 'Afficher le mot de passe',
  'auth.hide_password': 'Masquer le mot de passe',
  'auth.remember': 'Rester connecté',
  'auth.remember_hint': 'Laisse décoché sur un ordinateur ou un téléphone partagé.',
  'auth.google': 'Continuer avec Google',

  'signup.title': 'Crée ton compte',
  'signup.submit': 'Créer mon compte',
  'signup.has_account': 'Tu as déjà un compte ?',
  'signup.login_link': 'Connecte-toi',

  'login.submit': 'Me connecter',
  'login.forgot': 'Mot de passe oublié ?',
  'login.no_account': 'Pas encore de compte ?',
  'login.signup_link': 'Inscris-toi',
  'login.password_changed': 'Mot de passe changé. Connecte-toi avec le nouveau.',

  'forgot.title': 'Mot de passe oublié',
  'forgot.intro': "Donne l'email de ton compte : on t'envoie un code à 6 chiffres.",
  'forgot.send': 'Recevoir le code',
  'forgot.code_sent': 'Si un compte existe pour {email}, un code vient de lui être envoyé.',
  'forgot.new_password': 'Nouveau mot de passe',
  'forgot.submit': 'Changer le mot de passe',
  'forgot.other_email': 'Utiliser un autre email',

  'code.label': 'Code à 6 chiffres',
  'code.digit': 'Chiffre {n} sur 6',
  'code.resend': 'Renvoyer le code',
  'code.resend_in': 'Renvoyer le code dans {seconds} s',
  'code.resent': 'Nouveau code envoyé.',

  'verify.title': 'Vérifie ton email',
  'verify.intro': 'On a envoyé un code à 6 chiffres à {email}.',
  'verify.submit': 'Vérifier',
  'verify.later': 'Plus tard',
  'verify.wrong_email': 'Mauvais email ? Le changer',
  'verify.new_email': 'Nouvel email',
  'verify.current_password': 'Ton mot de passe actuel',
  'verify.change_submit': "Changer l'email",
  'verify.email_changed': 'Email changé. Un nouveau code est parti vers {email}.',

  'banner.verify': 'Vérifie ton email pour pouvoir faire les exercices.',
  'banner.verify_action': 'Vérifier',

  'google.loading': 'Connexion avec Google…',
  'google.error_title': 'Connexion avec Google impossible',
  'google.back': 'Retour à la connexion',
  'google.E_GOOGLE_DISABLED': "La connexion avec Google n'est pas disponible pour le moment.",
  'google.E_GOOGLE_CANCELLED': 'Connexion avec Google annulée.',
  'google.E_GOOGLE_STATE': 'La connexion avec Google a expiré. Réessaie.',
  'google.E_GOOGLE_FAILED': "Google n'a pas répondu correctement. Réessaie dans un instant.",
  'google.E_GOOGLE_EMAIL_NOT_VERIFIED':
    "Ton adresse email n'est pas confirmée chez Google. Confirme-la chez Google, ou inscris-toi avec ton email et un mot de passe.",
  'google.E_GOOGLE_ALREADY_LINKED': 'Ce compte Google est déjà relié à un autre compte Yekola.',
  'google.E_GOOGLE_ACCOUNT_HAS_GOOGLE':
    'Ce compte Yekola est déjà relié à un autre compte Google. Délie-le d’abord dans les réglages.',
  'google.E_GOOGLE_LOGIN_REQUIRED': 'Connecte-toi à Yekola, puis relie Google depuis les réglages.',
  'google.E_EMAIL_NOT_VERIFIED':
    "Vérifie d'abord ton adresse email : recopie le code reçu par email.",

  'onboarding.title': 'Bienvenue sur Yekola !',
  'onboarding.intro':
    '4 petites questions pour mieux te connaître. Tu peux passer celles que tu veux.',
  'onboarding.step': 'Question {n} sur {total}',
  'onboarding.finish': 'Terminer',
  'onboarding.goal.title': 'Pourquoi veux-tu apprendre ?',
  'onboarding.goal.trouver_emploi': 'Trouver un emploi',
  'onboarding.goal.changer_de_metier': 'Changer de métier',
  'onboarding.goal.freelance': 'Travailler en freelance',
  'onboarding.goal.creer_projet': 'Créer mon propre projet',
  'onboarding.goal.etudes': 'Pour mes études',
  'onboarding.goal.curiosite': 'Par curiosité',
  'onboarding.experience.title': 'As-tu déjà écrit du code ?',
  'onboarding.experience.jamais': 'Jamais',
  'onboarding.experience.un_peu': 'Un peu',
  'onboarding.experience.bases': 'Je connais les bases',
  'onboarding.experience.regulier': "J'en écris souvent",
  'onboarding.dailyMinutes.title': 'Combien de temps par jour ?',
  'onboarding.dailyMinutes.option': '{n} min par jour',
  'onboarding.source.title': 'Comment as-tu connu Yekola ?',
  'onboarding.source.bouche_a_oreille': 'Par le bouche-à-oreille',
  'onboarding.source.whatsapp': 'WhatsApp',
  'onboarding.source.facebook': 'Facebook',
  'onboarding.source.tiktok': 'TikTok',
  'onboarding.source.youtube': 'YouTube',
  'onboarding.source.instagram': 'Instagram',
  'onboarding.source.telegram': 'Telegram',
  'onboarding.source.ecole': "À l'école ou à l'université",
  'onboarding.source.recherche': 'En cherchant sur internet',
  'onboarding.source.autre': 'Autre',

  'learn.title': 'Mon cours',
  'learn.hello': 'Bonjour {name} !',
  'learn.soon': 'Tes cours arrivent ici très bientôt.',
} as const
