# Yekola

Application d'apprentissage du développement web, par étapes, façon Duolingo.
Public : étudiants et débutants francophones (RDC / Afrique francophone).
L'interface et les cours sont en français.

## Fonctionnement général

- Compte obligatoire. 3 ou 4 questions d'onboarding personnalisées à Yekola, facultatives.
- Progression verrouillée : on ne peut pas passer à l'étape suivante sans avoir terminé la précédente.

## Structure des cours

- Pas de notion de parcours. Chaque cours (HTML, CSS, JavaScript...) est indépendant : l'utilisateur choisit librement les cours qu'il veut suivre, dans l'ordre qu'il veut.
- Chaque cours a 3 niveaux : débutant, intermédiaire, difficile.
- Chaque niveau compte environ 15 à 20 leçons, selon le niveau.
- Le premier niveau d'un cours commence par une courte introduction et des définitions, puis les leçons (variables, etc.). Les niveaux suivants commencent par un rappel.
- Chaque leçon se termine par un petit QCM (quelques questions à choix multiple).
- Fin de niveau : un petit exercice de code pratique, simple et adapté au niveau (pas long).
- Verrouillage uniquement à l'intérieur d'un cours :
  - la leçon suivante s'ouvre quand le QCM de la leçon précédente est réussi
  - l'exercice de fin de niveau s'ouvre quand toutes les leçons du niveau sont terminées
  - le niveau suivant s'ouvre quand l'exercice de fin du niveau précédent est réussi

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
- Éditeur de code dans le navigateur : Monaco Editor ou Sandpack

## Façon de travailler

- Propose un plan et attends mon accord avant de créer ou modifier des fichiers.
- Avance étape par étape, avec des explications courtes en français.
- Code en TypeScript. Je préfère les boucles à reduce(), et pas d'opérateurs ternaires.
- Protection CSRF sur AdonisJS : csrfField() et token transmis manuellement en JS, sans le raccourci exceptRoutes.
