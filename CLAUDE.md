# Yekola

Application d'apprentissage du numérique, par étapes, façon Duolingo. Le MVP commence par le développement web.
Public : étudiants et débutants francophones (RDC / Afrique francophone).
L'interface et les cours sont disponibles en français et en anglais. Le MVP ne contient que du contenu en français, mais la structure est prête pour l'anglais : chaque cours a une langue (un cours par langue), et chaque utilisateur a une langue d'interface (fr par défaut).

## Fonctionnement général

- Compte obligatoire après 2 leçons. Un visiteur peut commencer sans compte (« Continuer sur le navigateur ») : l'api lui crée un compte invité, relié à son navigateur, qui peut suivre 2 leçons au total, tous cours confondus (contrôlé par le serveur), et faire l'onboarding. Après la 1re leçon : « Créer un profil » ou « Plus tard » ; après la 2e, le compte est obligatoire pour continuer. À l'inscription, le compte invité devient un vrai compte et garde sa progression ; à la connexion à un compte existant, sa progression y est fusionnée. Pas d'exercices de code ni d'emails pour un invité. Les réponses des invités comptent dans les stats par question (première réponse seulement). Les invités inactifs depuis 30 jours sont supprimés.
- 4 questions d'onboarding personnalisées à Yekola, facultatives : objectif, expérience en code, temps par jour, comment l'utilisateur a connu Yekola.
- Progression verrouillée : on ne peut pas passer à l'étape suivante sans avoir terminé la précédente.
- Rôles : utilisateur et admin. Le rôle admin ne peut jamais être attribué via l'inscription ou l'API, seulement à la main en base. Un tableau de bord admin (statistiques) viendra après le MVP.

## Structure des cours

- Pas de notion de parcours. Chaque cours (HTML, CSS, JavaScript...) est indépendant : l'utilisateur choisit librement les cours qu'il veut suivre, dans l'ordre qu'il veut.
- Chaque cours a une catégorie : programmation ou bureautique (programmation par défaut). Le MVP ne contient que des cours de programmation.
- Chaque cours a 3 niveaux : débutant, intermédiaire, difficile.
- Chaque niveau compte environ 15 à 20 leçons, selon le niveau.
- Le premier niveau d'un cours commence par une courte introduction et des définitions, puis les leçons (variables, etc.). Les niveaux suivants commencent par un rappel.
- Chaque leçon, y compris l'introduction et le rappel, se termine par un petit QCM (quelques questions à choix multiple). Le QCM est réussi à partir de 80 % de bonnes réponses.
- Fin de niveau : un petit exercice pratique, simple et adapté au niveau (pas long). Pour l'instant, le seul type d'exercice est « code » ; d'autres types viendront avec les cours de bureautique. Il est réussi à partir de 70 % des vérifications automatiques passées.
- Verrouillage uniquement à l'intérieur d'un cours :
  - la leçon suivante s'ouvre quand le QCM de la leçon précédente est réussi
  - l'exercice de fin de niveau est accessible dès que le niveau est ouvert (voir « Saut de niveau » ci-dessous) ; il compte comme « terminé normalement » si toutes les leçons du niveau sont finies
  - le niveau suivant s'ouvre quand l'exercice de fin du niveau précédent est réussi
  - Saut de niveau (comme Duolingo) : l'exercice de fin du niveau en cours (le premier niveau pas encore validé, niveau débutant compris) est toujours accessible, même si ses leçons ne sont pas finies. S'il est réussi avant la fin des leçons, le niveau est validé comme « sauté par test » et le niveau suivant s'ouvre. S'il est raté, l'utilisateur peut réessayer ou faire les leçons. Les leçons d'un niveau sauté restent accessibles pour réviser.
  - Les sauts se font dans l'ordre : impossible d'aller directement au niveau difficile sans avoir validé (terminé ou sauté par test) les niveaux débutant et intermédiaire.
- user_progress doit enregistrer comment un niveau a été validé : terminé normalement ou sauté par test.

## Format des leçons

- Pas de vidéos. Leçons courtes en texte, avec des exemples de code, comme Duolingo.
- Chaque leçon est découpée en petites étapes (explication courte, exemple), puis se termine par son petit QCM.
- Priorité à la légèreté : peu de data, chargement rapide, images réduites au minimum.

## Version 1 (MVP)

Cours HTML, CSS et JavaScript. Compte, choix de cours, leçons avec QCM, exercice de fin de niveau (vérifié automatiquement), suivi de la progression.

## Plus tard

- Nouveaux cours : TypeScript, Node.js, PHP, React, Vue.js, Claude Code, etc.
- Profil utilisateur, chat entre utilisateurs, jeux de mots pour assimiler le vocabulaire technique, rappels pour garder les utilisateurs actifs, assistant IA pour les explications, monétisation (paiement Mobile Money).

## Tables prévues

users, courses, enrollments, levels, lessons, lesson_steps, quizzes (rattachés aux leçons), quiz_options, level_exercises, user_progress.

## Stack

- api/ : AdonisJS (TypeScript) + PostgreSQL
- web/ : React + Vite + Tailwind CSS (PWA)
- Éditeur de code dans le navigateur : CodeMirror 6, avec un aperçu dans une iframe isolée (`sandbox="allow-scripts"`). Choisi pour sa légèreté, son bon usage sur téléphone et son fonctionnement hors ligne (Monaco et Sandpack sont trop lourds pour notre public).
- Vérification des exercices : le serveur est le seul arbitre. Le navigateur ne reçoit que les libellés des vérifications, jamais leurs paramètres, et ne montre que l'aperçu du code. Les solutions des exercices ne sont jamais envoyées au navigateur (après un échec, seulement l'explication). Pour les QCM, la bonne réponse d'une question n'est envoyée qu'après la réponse de l'élève à cette question, avec l'explication ; c'est toujours le serveur qui compte les réponses et valide la leçon (80 % sur la première réponse de chaque question).

## Compatibilité front / api (app installée)

- Les téléphones gardent l'ancienne version de l'app installée (PWA). Un changement d'api doit donc rester compatible avec l'ancien front pendant un certain temps : on ajoute (nouveau champ, nouvelle route, nouvel en-tête facultatif) plutôt que de renommer ou supprimer, et on retire l'ancien seulement plus tard.
- Le front envoie sa version dans l'en-tête `X-Yekola-Client`. Si l'api reçoit un front trop ancien (`MIN_CLIENT_VERSION`), elle répond 426 `E_CLIENT_OUTDATED`, et le front affiche « Nouvelle version disponible : recharge » au lieu d'une erreur incompréhensible. On ne monte `MIN_CLIENT_VERSION` que quand l'ancien front ne peut vraiment plus marcher.

## Façon de travailler

- Propose un plan et attends mon accord avant de créer ou modifier des fichiers.
- Avance étape par étape, avec des explications courtes en français.
- Code en TypeScript. Je préfère les boucles à reduce(), et pas d'opérateurs ternaires.
- Protection CSRF sur AdonisJS : csrfField() et token transmis manuellement en JS, sans le raccourci exceptRoutes.
