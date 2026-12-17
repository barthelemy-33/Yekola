# Feuille de route du backend (MVP)

Yekola enseigne le numérique ; le MVP commence par le développement web
(cours de programmation HTML, CSS et JavaScript). Chaque cours a une catégorie
(`programmation` ou `bureautique`) et chaque exercice un type (`code` pour
l'instant).

Le backend (`api/`) est terminé avant de commencer le frontend (`web/`).

| #   | Étape                                                                                                                                              | État |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| —   | Authentification (session, CSRF, rate limiting, « se souvenir de moi »)                                                                            | ✅   |
| —   | Rôles utilisateur / admin, statistiques admin                                                                                                      | ✅   |
| 1   | Tables des cours et de la progression, `content:sync`                                                                                              | ✅   |
| 2   | Onboarding (`GET` / `PUT /api/onboarding`)                                                                                                         | ✅   |
| 3   | Langue, catalogue, inscription à un cours, contenu d'une leçon (lecture seule)                                                                     | ✅   |
| 4   | Correction du QCM côté serveur (80 %), explications après correction                                                                               | ✅   |
| 5   | Exercices de fin de niveau : vérification automatique (70 %), saut de niveau                                                                       | ✅   |
| 6   | Service de progression : verrouillage, cadenas, étape suivante, pourcentage                                                                        | ✅   |
| 7   | Contenu réel des cours HTML, CSS et JavaScript (154 leçons, relues sur MDN)                                                                        | ✅   |
| 8   | Finitions : `content:sync` protégé ✅, messages FR/EN ✅, stats admin ✅, mot de passe oublié ✅, vérification de l'email ✅, revue de sécurité ✅ | ✅   |
| 9   | Connexion avec Google                                                                                                                              | ✅   |
| 10  | Compte et profil : nom, objectif quotidien, email, mot de passe, suppression                                                                       | ✅   |

## Étape 6 : service de progression (fait)

Les règles de verrouillage sont décrites dans `CLAUDE.md`. Elles sont
appliquées **côté API**, pas seulement affichées par le front.

Source de vérité unique : `api/app/services/course_progress.ts`
(`computeCourseProgress`, calcul pur, et `loadCourseProgress`, 4 requêtes
fixes). Il donne le statut de chaque niveau (`locked`, `open`, `validated`),
leçon et exercice (`locked`, `open`, `completed`), le pourcentage (leçons +
exercices, un niveau validé compte entièrement), l'étape suivante (`next`) et
`courseCompleted`. Une leçon déjà réussie reste toujours accessible.

### Verrouillage sur `GET /api/lessons/:id`

- Une leçon verrouillée est refusée avec **`403` et le code `E_LOCKED`**.
- Ce contrôle est fait dans `api/app/services/lesson_access.ts`
  (fonction `loadLessonForUser`), qui sert à la fois à la lecture
  (`GET /api/lessons/:id`) et au QCM (`POST /api/lessons/:id/quiz/start`
  et `POST /api/lessons/:id/quiz/answer`), dans cet ordre :
  1. `401` : visiteur non connecté ;
  2. `404` : leçon inconnue, chaîne non publiée ou cours dans l'autre langue ;
  3. `403 E_NOT_ENROLLED` : connecté mais pas inscrit au cours ;
  4. **`403 E_LOCKED` : leçon verrouillée.**
- Les exercices de fin de niveau passent par le même service
  (`api/app/services/exercise_access.ts`) : un niveau est ouvert si tous les
  niveaux publiés avant lui sont validés, sinon `403 E_LOCKED`.
- Le plan du cours montre les cadenas ; pour un visiteur ou un non-inscrit,
  `preview: true` et l'état d'un nouvel élève.
- Les réponses du QCM et de l'exercice renvoient `next` et, à la première
  réussite seulement, `unlocked` (leçon) ou `levelUnlocked` (niveau). Pour le
  QCM, c'est dans `result`, avec la réponse qui termine l'essai.

### QCM question par question (F4)

- `POST /api/lessons/:id/quiz/start` démarre un essai (`201`, `{ total }`) ;
  l'essai laissé à moitié est abandonné.
- `POST /api/lessons/:id/quiz/answer` avec `{ questionId, optionId }` :
  `correct`, `correctOptionId`, `explanation`, `counted`, `remaining`, et
  `result` (score, réussite, `next`, `unlocked`) avec la dernière première
  réponse. Sans essai démarré, un essai est créé.
- **Seule la première réponse à chaque question compte** (table
  `quiz_attempt_answers`, clé essai + question). Les stats par question ne
  comptent qu'elle, dans la même transaction. Les reprises sont corrigées avec
  `counted: false`.
- **Réponse renvoyée à l'identique** (perdue par le réseau) : même résultat
  que la première fois, y compris le résultat du QCM (gardé dans
  `quiz_attempts.result`), sans rien compter deux fois.
- L'essai en cours est verrouillé (`FOR UPDATE`) pendant une réponse : le QCM
  n'est terminé qu'une fois, même avec des envois simultanés.
- Limites : 60 envois par minute et par élève, 300 par IP.
- L'ancienne route `POST /api/lessons/:id/quiz` (QCM corrigé d'un bloc) est
  supprimée.

### Comptes invités (parcours d'entrée)

- `POST /api/guests` (`{ locale? }`, CSRF) : crée un compte invité (`users`
  avec `is_guest`, sans nom, email ni mot de passe) et ouvre sa session avec
  « se souvenir de moi ». `201` ; `200` si la session est déjà un invité ;
  `409 E_ALREADY_LOGGED_IN` pour un vrai compte. Limites par IP : 20 par
  heure, 60 par jour.
- Le middleware `auth()` refuse les invités (`403 E_ACCOUNT_REQUIRED`) ;
  `auth({ guests: true })` les accepte, seulement sur : `me`, `logout`,
  `onboarding`, `account/locale`, inscription à un cours, lecture d'une leçon
  et son QCM.
- **2 leçons au total par invité**, tous cours confondus : une leçon prend
  une place à la première lecture ou au premier QCM (verrou sur la ligne de
  l'invité). Au-delà : `403 E_ACCOUNT_REQUIRED` (message « Tu as fait tes
  2 leçons d'essai… »). Le cadenas et l'inscription au cours passent avant.
- `POST /api/auth/signup` depuis une session invité : l'invité devient le
  compte (même id), garde tout ; `created_at` devient la date d'inscription,
  `guest_started_at` reste. Deux inscriptions simultanées : la seconde reçoit
  le `422` habituel (email déjà pris), plus de `500`.
- `POST /api/auth/login` et Google depuis une session invité : fusion dans le
  compte (inscriptions ajoutées, meilleur score, essais additionnés, première
  réussite, onboarding repris si le compte ne l'a pas fait), puis l'invité
  est supprimé. Google sans compte existant : l'invité devient le compte.
- `GET /api/auth/me` renvoie `isGuest` et `guestLessonsLeft` : leçons d'essai
  qui restent (2, 1 ou 0) pour un invité, `null` pour un vrai compte (aussi
  dans les réponses d'inscription et de connexion). Une leçon compte dès
  qu'elle est ouverte ; le front s'en sert pour ses écrans, le serveur
  décide toujours.
- `last_active_at` mis à jour au plus une fois par heure ;
  `node ace guests:prune [--days=30]` supprime les invités inactifs.
- Stats admin : `guests` (invités actuels, commencés et convertis sur 30
  jours, taux de conversion). Comptes, inscriptions, onboarding et cours
  excluent les invités ; QCM et questions les comprennent.

### XP, série de jours et objectif de série (Phase 4 avancée)

Le serveur est le seul arbitre : le navigateur n'envoie jamais de XP ni de
date, il reçoit seulement le résultat.

- **XP**, gagnés à la fin d'un QCM réussi, dans la transaction qui valide la
  leçon : 10 XP la 1re fois qu'une leçon est réussie, +5 si ce QCM est
  parfait (100 %) ; 2 XP pour une révision réussie, une fois par leçon et
  par jour. Un QCM raté ne rapporte rien. Table `xp_events` (index uniques :
  pas de double comptage, même avec deux requêtes en même temps) et total
  `users.xp_total`.
- **XP des exercices** (F5), dans la transaction qui valide le niveau :
  20 XP la 1re fois qu'un exercice est réussi, 30 en tout si cette réussite
  fait sauter le niveau par test (pas 20 + 30) ; 2 XP pour un exercice déjà
  réussi et réussi à nouveau, une fois par exercice et par jour. Un exercice
  raté ne rapporte rien (`rewards: null`). Sources `exercise` et
  `exercise_redo` de `xp_events`, colonne `level_exercise_id` (une ligne vise
  une leçon ou un exercice, jamais les deux).
- **Série** : un jour avec au moins une leçon ou un exercice réussi
  (révisions comprises) compte. Actif hier : +1 ; déjà actif aujourd'hui : rien ; sinon : 1.
  Affichée à 0 si le dernier jour actif est avant hier (le record reste).
  Table `activity_days`, cache `users.streak_count/best/last_day`.
- **Objectif de série** : 7, 14 ou 30 jours, ou aucun (`streak_goal`).
  `goalReached` vaut vrai le jour exact où la série l'atteint.
- **Fuseau horaire** (`users.timezone`, IANA, `Africa/Kinshasa` par défaut) :
  le jour est celui de l'élève, calculé par le serveur au moment de
  l'événement. Envoyé à `POST /api/guests`, à l'inscription, à la connexion
  (avant la fusion d'un invité), au départ vers Google (`?tz=`) et par
  `PUT /api/account/profile` ; fuseau inconnu : `422`. Un changement par
  24 h au plus (les suivants sont ignorés), pour ne pas gagner de jours.
- Fin du QCM : `result.rewards` = `{ xpGained, xpTotal, streak: { count,
best, goal, extended, goalReached } }`, ou `null` (QCM raté, ou invité).
  Gardé avec l'essai : une réponse renvoyée reçoit les mêmes récompenses.
- `GET /api/auth/me` (et inscription, connexion) : `timezone`, `xp`, `streak`
  (`{ count, best, goal, doneToday }`) ; `null` pour un invité.
- `PUT /api/account/profile` : `streakGoal` (7, 14, 30 ou null) et `timezone`.
- **Invités** : ni XP ni série. À l'inscription (même ligne) ou à la
  connexion à un compte existant (fusion, Google compris), chaque leçon
  d'essai réussie rapporte ses XP de réussite (10, +5 si le QCM qui l'a
  validée était parfait). Une leçon déjà réussie par le compte ne rapporte
  rien, les révisions faites en invité non plus. Le jour compte pour la
  série seulement si une leçon d'essai a été réussie aujourd'hui.
- Pas de rattrapage pour les comptes créés avant : ils partent de 0 XP
  (pas encore d'utilisateurs réels).

### Vérification de toute la chaîne de publication

Le service vérifie que **toute la chaîne** est publiée : cours, niveau et leçon
(ou exercice). Un élément dont le cours ou le niveau n'est pas publié est
traité comme inexistant (`404`), même si lui-même est publié.

Seules les leçons publiées comptent pour calculer « la leçon suivante » et
« toutes les leçons du niveau sont terminées ».

## Étape 7 : contenu réel

- **Décision : 5 questions minimum par QCM**, imposé par `validateContent()`.
  Avec le seuil de 80 %, c'est le minimum pour tolérer une erreur (2 à 4
  questions exigeraient un sans-faute).
- Règles de rédaction : `api/content/README.md`.
- Méthode : plan du cours validé d'abord, puis un niveau à la fois, avec un
  commit par niveau. Ordre : HTML, puis CSS, puis JavaScript.
- **Exercices** : 8 à 10 vérifications précises, un code de départ à compléter.
  `content:sync` refuse un exercice dont la solution ne réussit pas 100 % des
  vérifications, ou dont le code de départ réussit déjà l'exercice.
- **QCM** : au moins 2 questions de code par leçon ; explications qui
  renvoient à la leçon sans définir ni traduire la réponse ; code entre
  accents graves. `tests/functional/content/real_content.spec.ts` contrôle
  le vrai contenu (règles qui se comptent).
- Avancement HTML : débutant (18 leçons) ✅, intermédiaire (17 leçons) ✅, difficile (16 leçons) ✅ ; relecture d’exactitude (MDN) appliquée.
- Avancement CSS : débutant (18 leçons) ✅, intermédiaire (17 leçons) ✅, difficile (16 leçons) ✅.
- Cours JavaScript : l'opérateur ternaire et `reduce()` ne sont pas enseignés
  comme outils (on utilise `if`/`else` et des boucles), mais montrés une fois,
  en lecture, à la fin du niveau intermédiaire.
- Avancement JavaScript : débutant (18 leçons) ✅, intermédiaire (18 leçons) ✅, difficile (16 leçons) ✅.

## Étape 5 : vérification des exercices (rappel des choix)

- **Le serveur est le seul arbitre.** Le navigateur ne reçoit que les libellés
  des vérifications (`checklist`), jamais leurs paramètres ni la solution.
- **HTML et CSS** sont analysés sans exécution (htmlparser2 + css-select, css-tree).
- **JavaScript** : QuickJS compilé en WebAssembly (`quickjs-emscripten-core` et
  `@jitl/quickjs-wasmfile-release-sync`, version fixée 0.32.0), dans un pool de
  2 workers. Un moteur neuf par soumission, sans aucune API Node.
  Limites : 1 s d'exécution, 32 Mo, pile de 256 Ko, worker tué à 2 s,
  20 000 caractères de code. Exercices JS limités à la logique pour le MVP
  (pas de DOM).
- **Limites de requêtes** : 10 soumissions par minute par utilisateur, 100 par IP.
- **Email vérifié obligatoire** pour voir et soumettre un exercice
  (403 `E_EMAIL_NOT_VERIFIED`) ; un invité reçoit d'abord `E_ACCOUNT_REQUIRED`.
- **Contenu** : la solution de chaque exercice doit réussir 100 % de ses
  vérifications, sinon `content:sync` et le seeder refusent le contenu.
- **Risque résiduel assumé** : un élève peut fausser ses propres résultats JS en
  modifiant les prototypes (`Number.prototype.toJSON`…). Il ne triche que pour
  lui-même ; aucune donnée ni aucun autre utilisateur n'est exposé.

## Test du double clic (corrigé)

Le test « double clic » de l'inscription à un cours dépassait parfois son
délai : toutes ses requêtes simultanées partageaient la connexion de la
transaction globale des tests. Il tourne désormais sans transaction partagée
(données réellement écrites, base vidée après le test), avec 5 clics
simultanés pour 3 élèves. Stable sur 10 lancements du fichier et 5 de la
suite complète (2026-12-06), et il détecte bien une version naïve
« chercher puis créer ».

## Étape 8 : finitions (fait)

Ordre : 8.1 protection de `content:sync`, 8.2 messages en français et en
anglais, 8.3 statistiques admin, 8.4 mot de passe oublié par code à 6
chiffres, 8.5 vérification de l'email, 8.6 revue de sécurité.

### 8.1 Protection de `content:sync` ✅

- `--dry-run` : la synchronisation complète tourne dans une transaction
  annulée à la fin. La commande affiche ce qui serait créé, modifié et
  dépublié, sans rien écrire.
- Avant toute dépublication (cours, niveau ou leçon), la commande liste les
  éléments, avec un avertissement et le nombre d'élèves qui ont déjà de la
  progression dessus, puis demande une confirmation.
- `--force` accepte d'avance, pour les scripts. Sans terminal interactif et
  sans `--force`, une dépublication est refusée et rien n'est écrit.

### 8.2 Messages en français et en anglais ✅

- `@adonisjs/i18n`, traductions dans `api/resources/lang/{fr,en}/*.json`
  (`errors.json`, `validator.json`). Un test vérifie que chaque clé existe
  dans les deux langues.
- Langue : celle du compte connecté, sinon `Accept-Language`, sinon le
  français (`app/services/i18n.ts`). Les erreurs levées avant le choix de la
  langue (CSRF) le font dans le gestionnaire d'erreurs.
- Le `code` des erreurs ne change jamais (le front s'en sert) ; seul le
  `message` est traduit. Les erreurs du code de l'élève (SyntaxError…)
  restent celles du moteur JavaScript.

### 8.3 Statistiques admin enrichies ✅

`GET /api/admin/stats` (chiffres agrégés uniquement) ajoute :

- `signupsPerWeek` : inscriptions par semaine, sur 12 semaines ;
- `courses` : par cours publié, inscrits, progression moyenne (même calcul
  que le parcours, `loadCourseProgressForUsers`) et élèves qui ont terminé ;
- `dropOffs` : élèves inscrits inactifs depuis 14 jours, comptés à l'étape où
  ils se sont arrêtés (leur « étape suivante ») ;
- `failedQuizzes` : QCM les plus ratés par leçon (essais moins réussites,
  une estimation : les essais refaits après une réussite comptent aussi) ;
- `missedQuestions` : questions les plus ratées, depuis la table
  `quiz_question_stats` (essais et erreurs par question, sans lien avec
  l'élève, incrémentés en une requête atomique `INSERT … ON CONFLICT`).
- `rankingMinAttempts` (10) : `failedQuizzes` et `missedQuestions` ne
  classent que les QCM et questions avec au moins 10 essais, pour qu'un
  « 1 sur 1 raté » (100 %) ne passe pas devant tout le reste. Sous ce seuil,
  la page Stats affiche « Peu de données ».

Limite connue : les progressions sont recalculées à chaque appel (deux
requêtes par cours). À mettre en cache si le nombre d'élèves devient grand.

### 8.4 Mot de passe oublié par code à 6 chiffres ✅

- `POST /api/auth/password/forgot { email }` : toujours 202 avec le même
  message. Si le compte existe, un code part par email, dans la langue du
  compte (`resources/lang/{fr,en}/emails.json`).
- `POST /api/auth/password/reset { email, code, password,
passwordConfirmation }` : 422 `E_INVALID_CODE`, la même erreur pour un email
  inconnu, un code faux ou un code expiré.
- Codes (`app/services/email_codes.ts`, table `email_codes`, un code par
  compte et par usage) :
  - tirés avec `crypto.randomInt` ;
  - stockés hachés (HMAC-SHA256 avec `EMAIL_CODE_SECRET`) ;
  - valables 15 minutes, 5 essais puis détruits, usage unique ;
  - une nouvelle demande remplace l'ancien code.
- Limites :
  - demande : 3 par heure par email (inconnus compris), 10 par heure par IP ;
  - saisie : 20 essais par IP toutes les 15 minutes.
- Fermeture de toutes les sessions (`app/services/sessions.ts`) : chaque
  session garde le `session_version` du compte, et le changement de mot de
  passe l'augmente et supprime les jetons « se souvenir de moi ».
- En développement, lancer Mailpit (`docker run -p 8025:8025 -p 1025:1025
axllent/mailpit`) et lire les emails sur http://localhost:8025. Les tests
  utilisent `mail.fake()`.

### 8.5 Vérification de l'email ✅

- Colonne `users.email_verified_at` (vide = non vérifié) et `emailVerified`
  dans les infos du compte (`/me`, `login`, `signup`).
- À l'inscription, un code à 6 chiffres part par email (usage
  `verify_email`, mêmes règles qu'en 8.4). L'élève peut apprendre tout de
  suite.
- `POST /api/account/email/verify { code }` (connecté) : 422 `E_INVALID_CODE`
  si le code est faux ou expiré.
- `POST /api/account/email/verification` (connecté) : renvoie un nouveau
  code, sauf si l'email est déjà vérifié.
- Limites : renvoi 3 par heure par compte et 10 par heure par IP ; saisie
  20 essais par IP toutes les 15 minutes.
- Une réinitialisation du mot de passe réussie marque aussi l'email vérifié
  (le code est arrivé dans la boîte mail).
- Middleware `verifiedEmail()` : 403 `E_EMAIL_NOT_VERIFIED`. Il servira pour
  relier Google (étape 9) et plus tard pour le paiement.
- Les comptes jamais vérifiés sont gardés, sans suppression automatique.

### 8.6 Revue de sécurité ✅

- **npm audit** : 0 vulnérabilité. `npm run audit:prod` vérifie les
  dépendances de production (`@japa/api-client` est passé en dépendance de
  développement).
- **Cookies** : session et « se souvenir de moi » en `HttpOnly`,
  `SameSite=Lax` (nécessaire au retour de Google), `Secure` en production,
  sans `Domain`. Nouvel identifiant de session à la connexion. Pas de cookie
  `XSRF-TOKEN` (le token passe par `GET /api/csrf-token`).
- **Variables d'environnement** (`app/services/env_rules.ts`) : le serveur
  refuse de démarrer si `APP_KEY` ou `EMAIL_CODE_SECRET` fait moins de
  32 caractères, si `MAIL_MAILER=brevo` n'a pas de `BREVO_API_KEY`, ou si la
  production n'a pas `SESSION_DRIVER` et `LIMITER_STORE` sur `database`.
- **Journaux** : les champs `password`, `passwordConfirmation`, `token`,
  `code` (de la requête), `cookie`, `authorization`, `x-csrf-token` et
  `set-cookie` sont remplacés par `[masqué]` (`config/logger.ts`). Un test
  provoque une panne pendant une réinitialisation et vérifie que les journaux
  ne contiennent ni code, ni mot de passe, ni cookie, ni token CSRF.
- **En-têtes** : CSP `default-src 'none'; frame-ancestors 'none'` (l'API ne
  renvoie que du JSON), `X-Frame-Options: DENY`, `nosniff`, HSTS 180 jours,
  `Referrer-Policy: no-referrer`, et `Cache-Control: no-store` sur
  `/api/auth/*`, `/api/account/*`, `/api/admin/*` et `/api/csrf-token`
  (ordinateurs partagés).
- **CORS désactivé** : le front et l'API sont sur le même domaine (proxy
  Vite en développement, reverse proxy en production).
- **Accepté** : l'inscription révèle qu'un email est déjà pris (limitée à
  30 requêtes par minute par IP).

Dépendances à surveiller, par ordre de priorité :

1. `quickjs-emscripten-core` et `@jitl/quickjs-wasmfile-release-sync` : le
   bac à sable qui exécute le code des élèves. **Suivre leurs mises à jour de
   sécurité en priorité** et les appliquer vite.
2. `@adonisjs/auth`, `@adonisjs/session`, `@adonisjs/shield` : connexion,
   sessions, CSRF.
3. `htmlparser2`, `css-tree`, `css-select`, `domhandler`, `domutils` : ils
   lisent le HTML et le CSS des élèves.
4. `@vinejs/vine` (validation), `pg` et `@adonisjs/lucid` (base),
   `@adonisjs/mail` (nodemailer).

### Décisions pour la suite de l'étape 8

- **Langue des messages** : celle du compte, sinon `Accept-Language`, sinon
  le français. Tous les messages existent en français et en anglais dès
  maintenant, même si les cours n'existent qu'en français.
- **Statistiques** : un abandon = 14 jours sans activité. Les réponses aux
  QCM sont comptées par question (essais et erreurs), sans lien avec l'élève,
  avec une incrémentation atomique.
- **Code à 6 chiffres** : 15 minutes, 5 essais, usage unique. Après le
  changement de mot de passe, toutes les sessions sont fermées et
  l'utilisateur doit se reconnecter. La route de réinitialisation renvoie la
  même erreur générique pour un email inconnu, un code faux ou expiré.
- **Emails** : Mailpit en développement (rien n'est envoyé). Le service
  d'envoi (Brevo par défaut) sera choisi au déploiement : le transport est
  configurable par variables d'environnement.

### Points à revoir plus tard

- **Statistiques admin** : pas de seuil de masquage des petits groupes pour
  l'instant (un seul admin, chiffres agrégés, peu d'élèves au début). À revoir
  si d'autres admins arrivent.
- **File d'envoi des emails** : la file en mémoire d'`@adonisjs/mail` suffit
  pour le MVP, mais un redémarrage du serveur pendant un envoi peut perdre un
  email. À remplacer par une vraie file (BullMQ ou la file d'AdonisJS).
- **Limites par IP, au déploiement** : beaucoup d'élèves partagent la même
  adresse IP (cybercafés, réseaux mobiles derrière un même NAT, écoles). Revoir
  les seuils par IP avec les vrais chiffres, et vérifier que `request.ip()`
  donne bien l'IP du client derrière le reverse proxy (`trustProxy`).
- **CORS** : désactivé, car le front et l'API sont sur le même domaine. Si
  un jour ils sont sur deux domaines, il faudra réactiver CORS avec une liste
  précise d'origines autorisées (jamais `origin: true` avec les cookies), et
  revoir `SameSite` des cookies.
- **Avant chaque déploiement** : lancer `npm run audit:prod` dans `api/`, et
  appliquer en priorité les mises à jour de sécurité de QuickJS.

## Étape 9 : connexion avec Google (fait)

- `@adonisjs/ally` (pilote Google). Variables facultatives
  `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` et `GOOGLE_CALLBACK_URL` : sans
  elles, les routes Google renvoient vers le front avec `E_GOOGLE_DISABLED`.
- Un seul domaine : le front à la racine, l'API sous `/api`, derrière un
  reverse proxy. En développement, le proxy Vite (port 5173) envoie `/api`
  vers le port 3333, et l'adresse de retour déclarée chez Google est
  `http://localhost:5173/api/auth/google/callback`. En production :
  `https://<domaine>/api/auth/google/callback`.
- Données : `users.password` facultatif ; table `user_identities`
  (`provider`, `provider_user_id` = `sub` de Google, `email`,
  `email_verified`), un Google par compte et un compte par Google. Aucun
  jeton Google n'est stocké.
- Infos du compte : `hasPassword` et `googleLinked` en plus.
- Routes :
  - `GET /api/auth/google/redirect?remember=1&lang=fr|en` : connexion ou
    création de compte. `lang` donne la langue d'un nouveau compte (sinon
    la langue du navigateur, sinon le français) ;
  - `GET /api/account/google/redirect` : relier Google depuis les réglages
    (connecté, email vérifié) ;
  - `GET /api/auth/google/callback` : retour de Google (30 par minute par IP),
    toujours une redirection vers la page `/google` du front ;
  - `DELETE /api/account/google` : délier, seulement si le compte a un mot de
    passe (`E_LAST_LOGIN_METHOD`).
- Règles :
  - email non confirmé par Google : refusé (`E_GOOGLE_EMAIL_NOT_VERIFIED`) ;
  - Google déjà relié : connexion au compte relié (le `sub` fait foi, même
    si l'email a changé chez Google) ;
  - compte avec le même email, **vérifié** : Google est relié, le mot de
    passe est gardé ;
  - compte avec le même email, **jamais vérifié** : Google est relié, l'ancien
    mot de passe est supprimé, l'email est marqué vérifié, toutes les
    sessions, jetons « se souvenir de moi » et codes en attente sont
    supprimés (un pirate qui a pré-créé le compte perd tout accès : testé) ;
  - aucun compte : création sans mot de passe, email vérifié, onboarding
    comme les autres ;
  - relier : email Google libre mais confirmé ; une identité déjà reliée à
    un autre compte est refusée (`E_GOOGLE_ALREADY_LINKED`), un second
    Google aussi (`E_GOOGLE_ACCOUNT_HAS_GOOGLE`) ;
  - un compte Google crée son mot de passe avec le code à 6 chiffres
    (parcours « mot de passe oublié ») ;
  - retours simultanés : contraintes d'unicité et un nouvel essai (testé avec
    5 appels en même temps).
- Sécurité : `state` d'ally vérifié (CSRF), à usage unique. Les redirections
  ne recopient plus la query string (`forwardQueryString: false`) : le `code`
  et le `state` de Google n'arrivent jamais dans l'adresse du front. En cas
  de panne de Google, seul le message d'erreur est journalisé.

## Étape 10 : compte et profil (fait)

Routes du compte connecté (`/api/account/…`, token CSRF) :

- `PUT profile { fullName?, dailyMinutes? }` : nom et objectif quotidien
  (même colonne que la réponse d'onboarding « temps par jour » :
  5, 10, 15 ou 30 minutes, `null` pour l'effacer).
- `PUT locale` : langue (inchangé).
- `PUT email { email, password | code }` : changement **immédiat**. Le
  nouvel email n'est pas vérifié, un code part vers la nouvelle adresse,
  **tous les anciens codes du compte sont supprimés**, les autres sessions
  sont fermées (l'appareil courant reste connecté) et un email de prévention
  part vers l'ancienne adresse (nouvelle adresse masquée). 3 par heure.
- `PUT password { currentPassword, password, passwordConfirmation }` :
  autres sessions fermées, appareil courant gardé (avec un nouveau jeton
  « se souvenir de moi » s'il en avait un), email de prévention. Un compte
  sans mot de passe en crée un par « mot de passe oublié » (`E_NO_PASSWORD`).
- `DELETE / { password | code }` : suppression immédiate du compte et de
  toutes ses données (clés étrangères en `CASCADE`), email de confirmation.
  Refusée pour un admin (`E_ADMIN_ACCOUNT`). Les compteurs anonymes des QCM
  restent. Les autres appareils redeviennent des visiteurs.
- `POST confirmation-code { action: change_email | delete_account }` : pour
  un compte sans mot de passe (Google), code envoyé à l'email actuel
  (usages `change_email` et `delete_account`, un code ne sert qu'à son
  action). Refusé pour un compte avec mot de passe (`E_USE_PASSWORD`).
- Mot de passe actuel faux (`E_WRONG_PASSWORD`) : 5 essais par compte, puis
  bloqué 15 minutes pour ces actions.

Corrections de sécurité de cette étape :

- **Email d'une autre personne** : un pirate pouvait mettre l'email de la
  victime sur son compte (non vérifié) après y avoir relié son Google. Un
  email jamais vérifié ne protège plus rien : à la connexion Google de la
  victime, le compte est repris et le Google du pirate retiré ; une
  réinitialisation du mot de passe qui prouve un email jamais vérifié retire
  aussi les identités Google reliées.
- **Validation traduite (bogue de 8.2)** : le fournisseur de messages
  d'`@adonisjs/i18n` modifiait l'option `otherField` de la règle `sameAs`,
  partagée par toutes les requêtes. Après un seul « mots de passe
  différents », plus aucune inscription ni réinitialisation ne passait
  jusqu'au redémarrage. Il reçoit maintenant une copie
  (`detect_user_locale_middleware.ts`), et un test le vérifie.

## Plus tard : Microsoft et Apple

- **Microsoft** : pas de module officiel dans `@adonisjs/ally`. Il faudrait un
  module de la communauté (`@tpointurier/ally-microsoft` ou `ally-entra`, à
  vérifier pour AdonisJS 7) et une inscription d'application dans Microsoft
  Entra ID (gratuite). L'email d'un compte Microsoft n'est pas toujours
  vérifié : jamais de fusion automatique sans confirmation.
- **Apple** : pas de module officiel non plus (fork de la communauté à
  auditer). Il faudrait un abonnement payant Apple Developer, un Service ID,
  une clé `.p8` et un secret JWT à renouveler au moins tous les 6 mois. Apple
  ne donne le nom qu'à la première connexion, peut donner une adresse relais,
  et renvoie l'utilisateur par un POST venant d'un autre site (exception CSRF
  contrôlée à prévoir). **Apple n'est pas obligatoire pour une PWA** : son
  obligation ne vise que les applications de l'App Store qui proposent une
  autre connexion sociale.

## Pour le frontend (`web/`)

- **CSP du front en production** : `index.html` contient deux petits scripts
  (thème appliqué avant l'affichage, message « Connexion lente ») et un bloc
  de styles pour l'écran de démarrage. La CSP du site devra les autoriser par
  leur empreinte (`'sha256-…'`), jamais avec `'unsafe-inline'`. À calculer au
  build (petit script) quand on configurera le serveur de mise en ligne.
- **Page Démo** (`/demo`, développement seulement) : à retirer quand les vrais
  écrans existeront, avec ses textes `demo.*` (encore présents dans le build).

- **Nouveau parcours d'entrée (décidé après F4)** : landing → « Continuer sur
  le navigateur » → onboarding → choix d'un cours → leçons sans compte.
  - **Compte invité côté serveur** (pas de progression dans le navigateur) :
    `POST /api/guests` crée une ligne `users` avec `is_guest`, sans email ni
    mot de passe, reliée au navigateur par la session (« se souvenir de moi »).
    Tout le code existant (inscription au cours, QCM, progression) sert tel
    quel, et le serveur reste le seul arbitre.
  - **2 leçons au total par invité, tous cours confondus**, contrôlé par le
    serveur (`403 E_ACCOUNT_REQUIRED` au-delà). Après la 1re : « Créer un
    profil » ou « Plus tard » ; après la 2e, compte obligatoire.
  - Les invités sont refusés par défaut (`auth()`) ; seules quelques routes
    les acceptent explicitement (`auth({ guests: true })`). Pas d'exercices de
    code, pas d'emails, pas de réglages du compte.
  - Inscription depuis une session invité (email ou Google) : l'invité devient
    un vrai compte, sur la même ligne. Connexion à un compte existant : la
    progression de l'invité y est fusionnée, puis l'invité est supprimé.
  - Les réponses des invités comptent dans les stats par question (première
    réponse seulement) ; les stats admin donnent à part le nombre d'invités
    et le taux de conversion.
  - Limites par IP sur la création d'invités ; `node ace guests:prune`
    supprime les invités inactifs depuis 30 jours.

- **Chemin d'un cours, à compléter avec F4** : le plan du cours
  (`GET /api/courses/:slug`) donne maintenant `stepsCount` et `started` pour
  chaque leçon (`started` : l'élève inscrit l'a déjà ouverte, c'est-à-dire
  qu'une ligne `user_progress` existe, créée à la première ouverture avec 0
  tentative). Affichés côté front en F4 : « 5 étapes » sur la carte, bulle et
  bouton « Continuer » pour une leçon déjà ouverte.

- **Onboarding, plus tard** : une petite icône SVG de notre style sur chaque
  réponse des 4 questions. Pas d'emojis : leur aspect change selon le
  téléphone, et certains vieux Android affichent un carré vide.

- **Lecteur de leçon (F4, front)** : page plein écran `/lecons/:id`, chargée
  à la demande (5 Ko gzip). Étapes une par une, puis QCM question par question
  corrigé par le serveur ; une réponse perdue par le réseau se renvoie telle
  quelle. Blocs de code : police de 14 px gardée, lignes jamais coupées,
  défilement horizontal du bloc seul (pas de la page) avec lueur sur le bord
  et indication « Glisse pour voir la suite » tant que l'élève n'a pas glissé.
  Sons Web Audio (volume 0,12), activés par défaut, clé `yekola-sons` (le
  réglage viendra en F6). Pas de reprise à l'étape, pas de coloration du code.

- **Leçon : retours et animations (F4)** : détaillés dans `docs/design.md`.
  Barre de progression, barre de retour verte ou rouge avec messages variés et
  « Continuer », « Explique ma réponse », secousse ou rebond, questions ratées
  reprises à la fin, écran de fin avec le pourcentage et « Revoir mes
  réponses ». Trois sons courts à nous. Pas de cœurs, pas d'énergie, pas
  d'abonnement à vendre pendant la leçon. **Décidé pour F4** : correction question
  par question côté API (une route qui corrige une réponse et renvoie juste /
  faux, la bonne réponse et l'explication), mais c'est toujours le serveur qui
  compte les réponses et valide la leçon. Après une mauvaise réponse au QCM,
  la barre rouge montre la bonne réponse et l'explication ; pour les exercices
  de code (F5), seulement l'explication, jamais la solution. Le score de 80 %
  compte la première réponse de chaque question : la reprise des questions
  ratées ne le change pas.

- **Affichage du contenu** : les textes des cours (étapes, questions, réponses,
  explications, consignes) sont en Markdown simple. Le front les affiche avec
  le **HTML brut désactivé** (par exemple `markdown-it` avec `html: false`) :
  tout le code du contenu est entre accents graves, et un test du contenu
  réel le vérifie.

- **Éditeur de code sur téléphone** : sous CodeMirror, une barre d'aide avec les
  symboles fréquents, difficiles à trouver sur un clavier de téléphone
  (`<`, `>`, `/`, `"`, `=`, puis `{`, `}`, `;`, `(`, `)` pour CSS et JS).
  Un appui insère le symbole à la position du curseur.

- **Page `/google`** : résultat du retour de Google, lu dans l'adresse :
  `?intent=login|link&status=ok` ou `&status=error&code=E_GOOGLE_…`. Le front
  traduit le code (les messages existent aussi dans
  `api/resources/lang/*/errors.json`). Les boutons Google sont des liens
  (navigation complète), pas des appels `fetch`. N'afficher « Relier Google »
  qu'aux comptes dont l'email est vérifié (sinon l'API répond 403 en JSON).

- **Numéro des étapes** : le front affiche le numéro de chaque étape d'une
  leçon (« Étape 4 sur 5 »), car les explications des QCM y renvoient
  (« Relis la quatrième étape… »).

- **Aperçu des exercices JavaScript (non corrigé)** : autoriser une page
  d'aperçu (`previewHtml`) pour les exercices JS, où le code de l'élève tourne
  pour de vrai dans l'iframe isolée, sur une vraie page. Cet aperçu ne compte
  pas dans la note : seul le bac à sable du serveur corrige.

## Plus tard : exercices JavaScript sur la page (type `dom`)

- Le bac à sable JS (QuickJS) n'a ni page (DOM), ni `setTimeout`, ni
  `localStorage`, ni `fetch`. Les leçons sur le DOM utilisent donc des
  questions de lecture de code, et les exercices JS se limitent à la logique
  (fonctions pures appelées par un code DOM montré dans la consigne).
- À ajouter plus tard : un type d'exercice `dom`, corrigé par le serveur, qui
  exécute le code de l'élève sur la page d'aperçu avec une implémentation de
  DOM isolée dans le worker. Vérifications du genre : « après un clic sur
  `#ajouter`, `#total` contient « 3 » ». Il demandera une migration de la
  contrainte de `level_exercises.type` et de nouveaux `kind` de vérification.

## Plus tard : étape « à toi d'essayer »

- Un nouveau type d'étape dans les leçons : un petit éditeur libre avec
  aperçu, **sans correction**, pour essayer le code de l'exemple. À
  envisager après le MVP (nouvelle valeur de `lesson_steps.type`, code de
  départ facultatif).

## Plus tard : exercices « remettre dans l'ordre » et « associer les paires » (après F5)

- **Remets les morceaux de code dans l'ordre**, en les touchant : très utile
  sur téléphone, où taper du code est pénible.
- **Associe les paires** : par exemple une balise et son rôle.
- Ces deux types demandent un nouveau format de contenu et de nouvelles règles
  dans l'API. Le serveur reste le seul juge des réponses : l'ordre attendu et
  les bonnes paires ne partent jamais vers le navigateur. Étape à part, avec
  son propre plan.

## Plus tard : autres catégories

- Cours de bureautique (catégorie `bureautique`) : ils demanderont d'autres
  types d'exercice que `code`, à ajouter à la contrainte de
  `level_exercises.type` par une migration.

# Feuille de route Yekola

## Fait

- [x] Authentification (session, CSRF, rate limiting, « se souvenir de moi »)
- [x] Rôles user/admin, statistiques admin
- [x] Tables des cours et de la progression, langues fr/en, catégories, types d'exercices
- [x] Onboarding (4 questions facultatives)
- [x] Catalogue, inscription aux cours, accès aux leçons
- [x] Leçons et QCM (correction côté serveur, 80 %)
- [x] Exercices de fin de niveau (bac à sable QuickJS, 70 %, saut de niveau)
- [x] Service de progression (cadenas, leçon suivante, pourcentage)
- [x] Contenu en français : HTML, CSS, JavaScript (154 leçons)

## Phase 1 : finir le backend du MVP

- [x] Étape 8 : finitions
  - protection de content:sync (--dry-run, confirmation avant de dépublier, --force)
  - messages d'erreur en français et en anglais selon la langue du compte
  - statistiques admin enrichies (inscriptions, cours suivis, progression moyenne, leçons où les élèves abandonnent, QCM les plus ratés, réponses d'onboarding)
  - mot de passe oublié par code à 6 chiffres (5 essais, expiration 10 à 15 min, haché, usage unique, sessions fermées après le changement) + service d'envoi d'emails (affichage en console en développement)
  - vérification de l'email par code à 6 chiffres (on apprend sans, mais relier Google et payer l'exigent)
  - revue de sécurité : npm audit, cookies sécurisés, variables d'environnement, journaux sans mot de passe ni token
- [x] Étape 9 : connexion avec Google (comptes sans mot de passe, table des identités sociales, fusion seulement si l'email est confirmé par Google)
- [x] Étape 10 : compte et profil (modifier le nom, l'email, le mot de passe, la langue ; objectif quotidien ; supprimer son compte)
  - changement d'email : `email_verified_at` redevient vide, un code de vérification part vers la nouvelle adresse et tous les anciens codes du compte (vérification et mot de passe oublié) sont invalidés

## Phase 2 : le front (web/)

- [x] Document de design (`docs/design.md`) : écrans, parcours, couleurs, thème clair/sombre, animations
- [x] F1 : création de `web/` (React, Vite, TypeScript, Tailwind v4, React Router), proxy `/api`, client API avec le token CSRF, traductions fr/en maison, thème clair/sombre sans flash, écran de démarrage et composants de chargement, ESLint (`no-ternary`, `no-array-reduce`), Vitest
- [x] F2 : compte (inscription, connexion email et Google, mot de passe oublié, onboarding, vérification de l'email avec bandeau sans blocage), code `E_INVALID_CREDENTIALS` dans l'API, tests Playwright à part (`npm run test:e2e`, base `yekola_e2e`)
- [x] F3 : catalogue et chemin d'un cours (pages ouvertes aux visiteurs pour la suite)
- [x] F4 : lecteur de leçon et QCM, avec retours et animations (barre de retour, « Explique ma réponse », questions ratées reprises, écran de fin, 3 sons)
- [x] Effets de récompense dans la leçon : combo (« 3 de suite ! », barre bleu → jaune → orange, son qui monte), étoiles, coche dessinée, brillance de la barre, fin festive (score qui monte, confettis, son de victoire plus long)
- [x] Effets, 2e version : réponses qui entrent l'une après l'autre, étapes qui glissent, rebond élastique, 12 étoiles, 36 confettis, chiffres qui sautent, onde sur la prochaine leçon, éclat de lumière sur le chemin, vibrations (Android), réglages « Effets » et « Vibrations » dans le profil
- [x] Sons plus chauds : marimba pour la bonne réponse et la victoire, cloche douce pour la mauvaise réponse (Web Audio, montée de ton du combo)
- [x] Nouveau parcours d'entrée : landing, compte invité côté serveur (2 leçons au total), onboarding, « Créer un profil / Plus tard », compte obligatoire après la 2e leçon (front : écran de fin à la réussite seulement, cadenas « profil nécessaire », carte invité ; e2e invité → inscription et invité → connexion)
- [x] XP, série de jours et objectif de série (7, 14, 30 jours), avancés de la Phase 4 : XP calculés par le serveur, série dans le fuseau de l'élève (envoyé automatiquement), rien pour les invités, leçons d'essai créditées à l'inscription ; front : récompenses en fin de leçon, carte « Ma série », objectif dans le profil
- [x] F5 : exercice avec éditeur (`/exercices/:id`, plein écran)
  - API : email vérifié obligatoire (403 `E_EMAIL_NOT_VERIFIED`, carte « Vérifie ton email » dans l'exercice, avec « Renvoyer le code » et « Mauvais email ? Le changer ») ; XP des exercices (20, 30 pour un saut de niveau, 2 par jour pour un exercice refait) et série
  - éditeur CodeMirror 6 chargé à la demande (cœur 97 Ko gzip, plus le langage : CSS 17 Ko, JS 39 Ko, HTML 58 Ko car il embarque CSS et JS) ; ni autocorrection, ni majuscule automatique, ni correcteur ; guillemets courbes remplacés par des guillemets droits ; barre de symboles collée au-dessus du clavier du téléphone (`visualViewport`)
  - aperçu dans une iframe isolée (`sandbox`, sans `allow-same-origin`, CSP `default-src 'none'`) : HTML sans script, CSS sur le HTML d'aperçu, JS dans un Worker avec console, délai maximum de 3 s et bouton « Arrêter » (une boucle sans fin ne bloque jamais l'onglet) ; l'aperçu ne compte jamais pour la note
  - brouillon gardé dans le navigateur, « Recommencer », résultat (score, ✓/✗, indices, erreur JS, jamais la solution), réussite (sons, confettis, XP, série, niveau débloqué, « Tu as sauté le niveau par test ! »), « Réessayer » et « Revoir les leçons »
  - e2e : vraie solution HTML lue dans le contenu (ratée puis réussie, saut de niveau, niveau suivant ouvert), boucle sans fin, téléphone avec clavier simulé
- [x] F6 : réglages (`/reglages`, lien depuis le profil), avec les routes de l'étape 10, sans changement de l'API
  - profil (nom, objectif quotidien), apparence et sons (thème, langue, effets, **sons**, vibrations), email (changement avec le mot de passe ou un code pour un compte Google, puis vérification sur place), mot de passe, Google (relier, délier, ou explication si c'est le seul moyen de connexion), déconnexion, suppression du compte en deux temps (brouillons de l'appareil effacés, message sur l'accueil)
  - « Mot de passe oublié » ouvert aussi à un élève connecté (créer ou changer son mot de passe par code) : email déjà rempli, prévenu qu'il sera déconnecté puis se reconnectera avec le nouveau mot de passe
  - un invité n'a que l'apparence ; un visiteur la règle sur le profil
- [x] Page Stats admin (`/admin/stats`, GET /api/admin/stats), lisible sur téléphone
  - entrée « Stats » dans le menu de l'app pour l'admin seulement (barre du bas, menu à gauche) ; un élève non admin voit « Page introuvable » sans télécharger la page, et le serveur reste le seul juge (403)
  - cartes : vue d'ensemble (2 × 2), inscriptions en barres SVG maison (30 jours / 12 semaines, total et meilleur jour), invités, cours (inscrits, progression moyenne, terminés), où les élèves s'arrêtent, QCM les plus ratés, questions les plus manquées (coupées à 2 lignes, un tap les ouvre), réponses d'onboarding en % ; deux colonnes sur grand écran
  - classements à partir de 10 essais (seuil appliqué par l'API, sinon le top 10 serait rempli de « 1 sur 1 ») ; « Peu de données » en dessous
  - e2e sur écran de téléphone : le compte passe admin par SQL dans `yekola_e2e` (jamais par l'API), pas de défilement de côté
- [x] F7 : app installable (PWA) et hors ligne, le serveur restant seul juge
  - `vite-plugin-pwa` (service worker écrit à la main, `src/sw/sw.ts`, désactivé en développement) : l'app gardée à l'installation (≈ 218 Ko gzip une fois), l'éditeur seulement au premier exercice ; manifest (`/apprendre`, `standalone`), icônes 192/512/maskable et iPhone produites par `scripts/make_icons.mjs`
  - API : le réseau d'abord (6 s au plus : au-delà, la copie, mise à jour en arrière-plan quand le réseau répond), copie relue sans réseau ou réseau trop lent, pour une liste blanche de lectures (`/auth/me`, catalogue, chemin, leçon, exercice) ; jamais d'écriture gardée ni mise en attente (QCM et « Vérifier » refusés hors ligne avec un message clair) ; copies effacées à la déconnexion, au compte oublié, au changement de compte, et quand le serveur dit « personne » (401)
  - prochaine leçon gardée en arrière-plan (chemin, fin de leçon réussie), sauf invité, économie de données ou sans réseau ; l'API ne la marque pas « ouverte » (`X-Yekola-Prefetch`) et répond 204 à un invité (ses 2 leçons d'essai restent entières)
  - version du front envoyée (`X-Yekola-Client`) : 426 `E_CLIENT_OUTDATED` sous `MIN_CLIENT_VERSION`, écran « Nouvelle version disponible » ; règle de compatibilité dans CLAUDE.md
  - bandeaux « Hors ligne · données du … » et « Nouvelle version disponible / Recharger » (jamais forcé) ; « Installer l'app » dans les réglages et carte unique après une leçon réussie (élève connecté) ; cadenas qui s'ouvre sur la leçon débloquée par le serveur
  - e2e sur l'app construite (projet Playwright « pwa », `vite preview`) : manifest et icônes, leçon préchargée relue après rechargement sans réseau, QCM et vérification refusés hors ligne, éditeur et brouillon hors ligne, retour en ligne, copies effacées à la déconnexion
- [x] Vibration sur Android avec son réglage (déjà fait avec les effets de leçon)
- [ ] Pages : inscription, connexion (email et Google), mot de passe oublié, onboarding, catalogue par catégorie, chemin d'un cours avec nœuds et cadenas, lecteur de leçon (« Étape 4 sur 5 »), QCM, exercice avec éditeur, profil
- [ ] Éditeur CodeMirror 6 avec barre de symboles (<, >, /, ", =, { } ; ( )) et aperçu dans une iframe isolée
- [x] Markdown affiché avec le HTML brut désactivé (F4 : afficheur maison, seulement **gras**, _italique_ et `code`, les seuls utilisés par les cours ; un test affiche toutes les leçons des 3 cours)
- [x] Animations légères en CSS/SVG (cadenas qui s'ouvre en F7, coche et éclat de validation en F4)
- [ ] Étape « à toi d'essayer » (éditeur libre sans correction)
- [x] Mode hors ligne pour les leçons déjà chargées (F7, plus la prochaine leçon)
- [x] Landing v2 : 5 sections avec icônes SVG à nous, rappel « Essayer une leçon », bas de page Confidentialité / Conditions / Contact ; icône sur chaque réponse de l'onboarding
- [x] Landing v3 : en-tête qui reste en haut, grands dessins SVG à nous, bande des cours (HTML, CSS, JavaScript), 6 sections dessin + texte (leçons courtes, corrigé tout de suite, vrai code, sans connexion, rythme, gratuit pour commencer), « Installe l'app », bande de fin bleu nuit avec le bas de page en colonnes, animations au défilement
- [ ] Test sur de vrais téléphones, accessibilité, poids des pages

## Phase 3 : mise en ligne et premiers utilisateurs

- [x] Préparer la mise en ligne sans rien lancer sur un serveur : modèles Caddy et systemd, scripts de déploiement, de sauvegarde chiffrée hors du serveur, de test de restauration et de vérification (`deploy/`), guide pas à pas avec la sécurité du serveur et la liste des comptes (`docs/deploiement.md`)
- [ ] Mise en ligne : suivre `docs/deploiement.md` (comptes, serveur, secrets saisis sur le serveur, premier déploiement, `check.sh`, premier test de restauration)
- [ ] `npm run audit:prod` avant chaque déploiement (QuickJS en priorité)
- [x] `trustProxy` : l'api ne croit que Caddy, sur la même machine (vraie IP de l'élève dans les limites)
- [ ] Revoir les limites par IP (réseaux partagés : cybercafés, réseaux mobiles)
- [x] Sentry côté api seulement, jamais le contenu des requêtes ni de données personnelles (messages d'erreur nettoyés)
- [x] Page de politique de confidentialité, liée depuis la landing (exigée pour la validation de la connexion Google) : `/confidentialite` et `/conditions` (landing v2)
- [ ] Avant la mise en ligne, rendre vrais les points des pages Confidentialité / Conditions qui ne le sont pas encore (hébergeur nommé, HTTPS, sauvegardes de 3 mois au plus, `guests:prune` quotidien, éditeur et adresse de contact)
- [x] Tâche planifiée qui efface les lignes périmées de la table `rate_limits` : `node ace rate_limits:prune` et son minuteur systemd (à activer sur le serveur)
- [ ] Après la mise en ligne : deux sections de plus sur la landing (à choisir à ce moment-là)
- [x] Tâche planifiée quotidienne `node ace guests:prune` (invités inactifs depuis 30 jours) : minuteur systemd prêt (à activer sur le serveur)
- [ ] Faire les trois cours comme un élève et noter tout ce qui est confus ou faux
- [ ] 10 à 20 premiers utilisateurs, retours, corrections

## Phase 4 : engagement et croissance

- [x] Série de jours, objectif de série (7, 14, 30 jours), points d'expérience (XP) : avancés en Phase 2
- [ ] Quête du jour (objectif lié au temps choisi à l'onboarding)
- [ ] Rappels pour garder les utilisateurs actifs
- [ ] Contenu en anglais (HTML, CSS, JavaScript)
- [ ] Monétisation avec paiement Mobile Money (email vérifié obligatoire)

## Phase 5 : plus tard

- [ ] Bureautique : Word, Excel, PowerPoint (nouveau type d'exercice interactif : faux écran, glisser-déposer, remettre dans l'ordre ; écrans dessinés en HTML/CSS ou SVG, pas de lourdes images)
- [ ] Nouveaux langages : TypeScript, Node.js, PHP, Python, React, Vue.js, Claude Code (chaque langage pose la question de sa vérification côté serveur)
- [ ] Type d'exercice « dom » corrigé par le serveur
- [ ] Profil public, chat entre utilisateurs, jeux de mots pour le vocabulaire technique
- [ ] Assistant IA pour les explications
- [ ] Connexion Microsoft et Apple
- [ ] Bac à sable plus fort (conteneur) si l'app grandit

## Méthode, à chaque étape

Plan d'abord (sans rien modifier), validation, branche dédiée, tests qui savent échouer, relecture, fusion dans main avec commit de fusion, push.
