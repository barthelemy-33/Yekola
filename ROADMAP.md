# Feuille de route du backend (MVP)

Yekola enseigne le numérique ; le MVP commence par le développement web
(cours de programmation HTML, CSS et JavaScript). Chaque cours a une catégorie
(`programmation` ou `bureautique`) et chaque exercice un type (`code` pour
l'instant).

Le backend (`api/`) est terminé avant de commencer le frontend (`web/`).

| # | Étape | État |
|---|---|---|
| — | Authentification (session, CSRF, rate limiting, « se souvenir de moi ») | ✅ |
| — | Rôles utilisateur / admin, statistiques admin | ✅ |
| 1 | Tables des cours et de la progression, `content:sync` | ✅ |
| 2 | Onboarding (`GET` / `PUT /api/onboarding`) | ✅ |
| 3 | Langue, catalogue, inscription à un cours, contenu d'une leçon (lecture seule) | ✅ |
| 4 | Correction du QCM côté serveur (80 %), explications après correction | ✅ |
| 5 | Exercices de fin de niveau : vérification automatique (70 %), saut de niveau | ✅ |
| 6 | Service de progression : verrouillage, cadenas, étape suivante, pourcentage | ✅ |
| 7 | Contenu réel des cours HTML, CSS et JavaScript (154 leçons, relues sur MDN) | ✅ |
| 8 | Finitions : stats admin enrichies, messages en français, protection de `content:sync`, revue de sécurité | à faire |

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
  (`GET /api/lessons/:id`) et à la correction du QCM
  (`POST /api/lessons/:id/quiz`), dans cet ordre :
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
  réussite seulement, `unlocked` (leçon) ou `levelUnlocked` (niveau).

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

## Étape 8 : protection de `content:sync`

- **Mode simulation** (par exemple `--dry-run`) : affiche ce qui va être créé,
  modifié ou dépublié, **sans rien écrire en base**.
- **Confirmation** : quand la commande va dépublier un cours, elle le liste et
  demande une confirmation avant d'appliquer les changements (avec une option
  pour l'accepter d'avance dans un script, par exemple `--force`).

## Pour le frontend (`web/`)

- **Affichage du contenu** : les textes des cours (étapes, questions, réponses,
  explications, consignes) sont en Markdown simple. Le front les affiche avec
  le **HTML brut désactivé** (par exemple `markdown-it` avec `html: false`) :
  tout le code du contenu est entre accents graves, et un test du contenu
  réel le vérifie.

- **Éditeur de code sur téléphone** : sous CodeMirror, une barre d'aide avec les
  symboles fréquents, difficiles à trouver sur un clavier de téléphone
  (`<`, `>`, `/`, `"`, `=`, puis `{`, `}`, `;`, `(`, `)` pour CSS et JS).
  Un appui insère le symbole à la position du curseur.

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

## Plus tard : autres catégories

- Cours de bureautique (catégorie `bureautique`) : ils demanderont d'autres
  types d'exercice que `code`, à ajouter à la contrainte de
  `level_exercises.type` par une migration.

