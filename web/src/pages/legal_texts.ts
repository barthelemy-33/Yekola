import type { Locale } from '../i18n/types.ts'

/**
 * Textes des pages Confidentialité et Conditions (chargés seulement avec ces
 * pages, pas avec l'accueil). Chaque phrase doit rester vraie dans le code :
 * changer une donnée gardée, un service ou une durée demande de relire ces
 * textes (docs/design.md, section 13).
 */
export interface LegalSection {
  title: string
  paragraphs?: string[]
  items?: string[]
}

export interface LegalDoc {
  title: string
  intro: string
  sections: LegalSection[]
}

export type LegalKind = 'privacy' | 'terms'

/** Date de la dernière mise à jour des deux textes. */
export const LEGAL_UPDATED = '2026-12-17'

const fr: Record<LegalKind, LegalDoc> = {
  privacy: {
    title: 'Confidentialité',
    intro:
      'Cette page explique quelles données Yekola garde, pourquoi, avec quels services, pendant combien de temps, et ce que tu peux faire.',
    sections: [
      {
        title: 'Ce que nous gardons',
        items: [
          'Ton compte : ton nom, ton adresse email, ton mot de passe (jamais en clair : nous ne gardons qu’une empreinte), ta langue et ton fuseau horaire (pour compter tes jours de série au bon moment).',
          'Ton avatar, si tu en crées un : seulement la liste de tes choix (peau, coiffure, yeux, lunettes, vêtement, fond et leurs couleurs), jamais de photo. Il est affiché dans ton profil. Sans avatar, nous affichons l’initiale de ton nom. Un compte invité n’a pas d’avatar.',
          'Si tu te connectes avec Google : l’identifiant de ton compte Google, son adresse email et ton nom. Nous ne recevons jamais ton mot de passe Google.',
          'Tes réponses à l’onboarding, si tu les donnes : ton objectif, ton expérience en code, ton temps par jour et comment tu as connu Yekola. Ces questions sont facultatives.',
          'Ta progression : les cours que tu suis, tes leçons et exercices terminés, tes réponses aux QCM, tes scores, le dernier code envoyé pour chaque exercice, tes points (XP), ta série de jours et ta dernière activité.',
          'Sans compte (« Continuer ») : un compte invité sans nom ni email, relié à ton navigateur, avec ta langue, ton fuseau horaire, tes réponses à l’onboarding et ta progression.',
          'Pour la sécurité : un cookie de session pour rester connecté (et un cookie « Se souvenir de moi » si tu le choisis, valable 30 jours), et ton adresse IP, utilisée peu de temps pour limiter les abus (par exemple trop d’essais de mot de passe).',
          'Les codes envoyés par email : gardés sous forme d’empreinte, valables 15 minutes.',
        ],
      },
      {
        title: 'Ce qui reste sur ton téléphone',
        paragraphs: [
          'Tes choix (langue, thème, sons, effets), le dernier cours ouvert, le brouillon de ton code d’exercice, et une copie des leçons déjà ouvertes pour les relire sans connexion. Les copies des leçons sont effacées quand tu te déconnectes ; les brouillons, quand tu supprimes ton compte depuis ce téléphone.',
        ],
      },
      {
        title: 'Pourquoi',
        items: [
          'Faire marcher Yekola : te connecter, garder ta progression, ouvrir les leçons suivantes, corriger tes QCM et ton code.',
          'T’envoyer les emails nécessaires : codes de vérification, de connexion ou de mot de passe, et avis sur ton compte (email ou mot de passe changé, compte supprimé).',
          'Améliorer les cours : nous regardons des chiffres d’ensemble (par exemple les questions les plus manquées, ou comment les élèves ont connu Yekola), jamais pour juger une personne.',
        ],
        paragraphs: [
          'Pas de publicité, pas de vente de données, pas d’outil de mesure d’audience ni de traceur publicitaire.',
        ],
      },
      {
        title: 'Les services que nous utilisons',
        items: [
          'Brevo : envoie nos emails. Brevo reçoit ton adresse email, ton nom et le contenu du message.',
          'Google : seulement si tu choisis « Continuer avec Google ». Google sait alors que tu te connectes à Yekola, selon ses propres règles de confidentialité.',
          'Notre hébergeur : le serveur et la base de données où sont gardées les données ci-dessus.',
          'Sentry, quand il est activé : un service qui nous signale les erreurs du serveur pour que nous les corrigions. Il ne reçoit jamais le contenu de tes requêtes ni les données de ton compte : seulement le type d’erreur, son message nettoyé (sans email, adresse IP ni valeur saisie), l’endroit du code concerné et le chemin appelé sur le serveur (par exemple /api/lessons/:id, sans ton identifiant). Il n’est pas utilisé dans l’app sur ton téléphone ou ton navigateur.',
        ],
      },
      {
        title: 'Combien de temps',
        items: [
          'Ton compte et ta progression : tant que tu gardes ton compte.',
          'Un compte invité : supprimé après 30 jours sans activité.',
          'Ta session : 7 jours sans activité, ou 30 jours avec « Se souvenir de moi ».',
          'Quand tu supprimes ton compte, tout ce qui y est lié est effacé tout de suite. Restent seulement des compteurs anonymes par question de QCM (nombre de bonnes et de mauvaises premières réponses), qui ne permettent pas de te retrouver.',
          'Les copies de sauvegarde de la base sont effacées au bout de 3 mois au plus.',
        ],
      },
      {
        title: 'Tes droits',
        items: [
          'Changer ton nom, ton email, ta langue ou ton mot de passe dans les Réglages.',
          'Supprimer ton compte dans les Réglages, à tout moment.',
          'Recevoir une copie de tes données, les faire corriger, ou poser une question : écris-nous (lien « Contact » en bas de l’accueil). Nous répondons dans un délai d’un mois.',
        ],
      },
      {
        title: 'Sécurité',
        paragraphs: [
          'La connexion au site est chiffrée (HTTPS). Les mots de passe et les codes envoyés par email ne sont gardés que sous forme d’empreinte, et le nombre d’essais est limité.',
        ],
      },
      {
        title: 'Changements',
        paragraphs: [
          'Si cette page change, la date de mise à jour en haut de la page change aussi.',
        ],
      },
    ],
  },
  terms: {
    title: 'Conditions d’utilisation',
    intro: 'En utilisant Yekola, tu acceptes ces conditions. Elles sont courtes : lis-les.',
    sections: [
      {
        title: 'Le service',
        paragraphs: [
          'Yekola t’aide à apprendre le numérique pas à pas : leçons courtes, QCM, et exercices de code vérifiés automatiquement.',
        ],
      },
      {
        title: 'Gratuit pour commencer',
        paragraphs: [
          'Tu peux essayer 2 leçons sans compte, puis créer un compte gratuit pour continuer. Des options payantes pourront arriver plus tard : elles seront annoncées clairement, et rien ne te sera facturé sans ton accord.',
        ],
      },
      {
        title: 'Ton compte',
        items: [
          'Donne une adresse email qui est la tienne, et garde ton mot de passe pour toi.',
          'Tu es responsable de ce qui se fait avec ton compte. Si tu penses que quelqu’un d’autre l’utilise, change ton mot de passe et écris-nous.',
          'Si tu es mineur, utilise Yekola avec l’accord d’un parent ou d’un tuteur.',
        ],
      },
      {
        title: 'Bon usage',
        items: [
          'Pas de tentative de contourner les vérifications, d’attaquer ou de surcharger le service, ni de créer des comptes en masse.',
          'Le code que tu écris dans les exercices est exécuté dans un espace isolé pour être corrigé : n’y mets pas d’informations personnelles.',
        ],
      },
      {
        title: 'Contenu',
        paragraphs: [
          'Les leçons, exercices, textes et le logo appartiennent à Yekola. Tu peux t’en servir pour apprendre, pas les recopier pour les publier ailleurs. Le code que tu écris reste à toi : nous le gardons seulement pour le corriger et suivre ta progression.',
        ],
      },
      {
        title: 'Disponibilité',
        paragraphs: [
          'Nous faisons de notre mieux pour que Yekola marche et que les cours soient justes, sans pouvoir le garantir. Les cours et l’app peuvent changer. Si tu trouves une erreur, signale-la-nous.',
        ],
      },
      {
        title: 'Fin',
        paragraphs: [
          'Tu peux supprimer ton compte à tout moment dans les Réglages. Nous pouvons fermer un compte qui ne respecte pas ces conditions.',
        ],
      },
      {
        title: 'Tes données',
        paragraphs: ['Ce que nous gardons et pourquoi : voir la page Confidentialité.'],
      },
      {
        title: 'Changements',
        paragraphs: [
          'Si ces conditions changent, la date de mise à jour en haut de la page change aussi.',
        ],
      },
    ],
  },
}

const en: Record<LegalKind, LegalDoc> = {
  privacy: {
    title: 'Privacy',
    intro:
      'This page explains what data Yekola keeps, why, with which services, for how long, and what you can do about it.',
    sections: [
      {
        title: 'What we keep',
        items: [
          'Your account: your name, your email address, your password (never in plain text: we only keep a hash), your language and your time zone (to count your streak days at the right time).',
          'Your avatar, if you create one: only the list of your choices (skin, hairstyle, eyes, glasses, clothes, background and their colors), never a photo. It is shown on your profile. Without an avatar, we show the first letter of your name. A guest account has no avatar.',
          'If you sign in with Google: your Google account ID, its email address and your name. We never receive your Google password.',
          'Your onboarding answers, if you give them: your goal, your coding experience, your time per day and how you heard about Yekola. These questions are optional.',
          'Your progress: the courses you follow, your finished lessons and exercises, your quiz answers, your scores, the last code you sent for each exercise, your points (XP), your day streak and your last activity.',
          'Without an account (“Continue”): a guest account with no name or email, linked to your browser, with your language, your time zone, your onboarding answers and your progress.',
          'For security: a session cookie to keep you signed in (and a “Remember me” cookie if you choose it, valid for 30 days), and your IP address, used briefly to limit abuse (for example too many password attempts).',
          'Codes sent by email: kept as a hash, valid for 15 minutes.',
        ],
      },
      {
        title: 'What stays on your phone',
        paragraphs: [
          'Your choices (language, theme, sounds, effects), the last course you opened, the draft of your exercise code, and a copy of the lessons you already opened, to read them offline. Lesson copies are deleted when you sign out; drafts, when you delete your account from this phone.',
        ],
      },
      {
        title: 'Why',
        items: [
          'To run Yekola: sign you in, keep your progress, unlock the next lessons, grade your quizzes and your code.',
          'To send you the emails you need: verification, sign-in or password codes, and account notices (email or password changed, account deleted).',
          'To improve the courses: we look at overall numbers (for example the most missed questions, or how learners heard about Yekola), never to judge a person.',
        ],
        paragraphs: ['No ads, no selling of data, no audience measurement tool or ad tracker.'],
      },
      {
        title: 'Services we use',
        items: [
          'Brevo: sends our emails. Brevo receives your email address, your name and the content of the message.',
          'Google: only if you choose “Continue with Google”. Google then knows you are signing in to Yekola, under its own privacy rules.',
          'Our hosting provider: the server and the database where the data above is kept.',
          'Sentry, when it is turned on: a service that reports server errors to us so we can fix them. It never receives the content of your requests or your account data: only the type of error, its cleaned message (no email, IP address or typed value), the place in the code, and the server path that was called (for example /api/lessons/:id, without your id). It is not used in the app on your phone or browser.',
        ],
      },
      {
        title: 'How long',
        items: [
          'Your account and your progress: as long as you keep your account.',
          'A guest account: deleted after 30 days without activity.',
          'Your session: 7 days without activity, or 30 days with “Remember me”.',
          'When you delete your account, everything linked to it is deleted right away. Only anonymous counters per quiz question remain (number of right and wrong first answers), which cannot identify you.',
          'Database backup copies are deleted after 3 months at most.',
        ],
      },
      {
        title: 'Your rights',
        items: [
          'Change your name, email, language or password in Settings.',
          'Delete your account in Settings, at any time.',
          'Get a copy of your data, have it corrected, or ask a question: write to us (“Contact” link at the bottom of the home page). We answer within one month.',
        ],
      },
      {
        title: 'Security',
        paragraphs: [
          'The connection to the site is encrypted (HTTPS). Passwords and email codes are only kept as hashes, and the number of attempts is limited.',
        ],
      },
      {
        title: 'Changes',
        paragraphs: ['If this page changes, the update date at the top of the page changes too.'],
      },
    ],
  },
  terms: {
    title: 'Terms of use',
    intro: 'By using Yekola, you accept these terms. They are short: read them.',
    sections: [
      {
        title: 'The service',
        paragraphs: [
          'Yekola helps you learn digital skills step by step: short lessons, quizzes, and code exercises checked automatically.',
        ],
      },
      {
        title: 'Free to start',
        paragraphs: [
          'You can try 2 lessons without an account, then create a free account to continue. Paid options may come later: they will be clearly announced, and nothing will be charged without your consent.',
        ],
      },
      {
        title: 'Your account',
        items: [
          'Use an email address that is yours, and keep your password to yourself.',
          'You are responsible for what is done with your account. If you think someone else is using it, change your password and write to us.',
          'If you are a minor, use Yekola with the consent of a parent or guardian.',
        ],
      },
      {
        title: 'Fair use',
        items: [
          'No attempts to bypass the checks, attack or overload the service, or create accounts in bulk.',
          'The code you write in exercises runs in an isolated space to be graded: do not put personal information in it.',
        ],
      },
      {
        title: 'Content',
        paragraphs: [
          'The lessons, exercises, texts and logo belong to Yekola. You may use them to learn, not copy them to publish elsewhere. The code you write stays yours: we only keep it to grade it and track your progress.',
        ],
      },
      {
        title: 'Availability',
        paragraphs: [
          'We do our best to keep Yekola working and the courses accurate, but cannot guarantee it. The courses and the app may change. If you find a mistake, please tell us.',
        ],
      },
      {
        title: 'Ending',
        paragraphs: [
          'You can delete your account at any time in Settings. We may close an account that does not follow these terms.',
        ],
      },
      {
        title: 'Your data',
        paragraphs: ['What we keep and why: see the Privacy page.'],
      },
      {
        title: 'Changes',
        paragraphs: ['If these terms change, the update date at the top of the page changes too.'],
      },
    ],
  },
}

export const LEGAL: Record<Locale, Record<LegalKind, LegalDoc>> = { fr, en }
