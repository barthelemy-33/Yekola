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
| 6 | Service de progression : règles de verrouillage | à faire |
| 7 | Contenu réel des cours HTML, CSS et JavaScript | à faire |
| 8 | Finitions : stats admin enrichies, messages en français, protection de `content:sync`, revue de sécurité | à faire |

## Étape 6 : règles imposées au service de progression

Les règles de verrouillage sont décrites dans `CLAUDE.md`. Elles doivent être
appliquées **côté API**, pas seulement affichées par le front.

### Verrouillage sur `GET /api/lessons/:id`

- Une leçon verrouillée est refusée avec **`403` et le code `E_LOCKED`**.
- Ce contrôle s'ajoute dans `api/app/services/lesson_access.ts`
  (fonction `loadLessonForUser`, emplacement indiqué par un commentaire),
  qui sert à la fois à la lecture (`GET /api/lessons/:id`) et à la
  correction du QCM (`POST /api/lessons/:id/quiz`). Il vient **après** les
  contrôles existants, dans cet ordre :
  1. `401` : visiteur non connecté ;
  2. `404` : leçon inconnue, chaîne non publiée ou cours dans l'autre langue ;
  3. `403 E_NOT_ENROLLED` : connecté mais pas inscrit au cours ;
  4. **`403 E_LOCKED` : leçon verrouillée.**
- Les exercices de fin de niveau appliquent déjà leurs règles depuis l'étape 5
  (`api/app/services/exercise_access.ts` et `level_progress.ts`) : un niveau
  est ouvert si tous les niveaux publiés avant lui sont validés, sinon
  `403 E_LOCKED`. L'étape 6 réutilisera `levelStates()` pour les leçons.

### Vérification de toute la chaîne de publication

Le service vérifie que **toute la chaîne** est publiée : cours, niveau et leçon
(ou exercice). Un élément dont le cours ou le niveau n'est pas publié est
traité comme inexistant (`404`), même si lui-même est publié.

Seules les leçons publiées comptent pour calculer « la leçon suivante » et
« toutes les leçons du niveau sont terminées ».

## Étape 7 : décision à prendre sur la taille des QCM

Avec le seuil de 80 %, un QCM de 2 à 4 questions exige un sans-faute
(une erreur donne 50 %, 67 % ou 75 %). Il faut au moins 5 questions pour
tolérer une erreur. La décision est reportée à l'écriture du contenu réel,
avec une **préférence pour 5 questions minimum par QCM**, qui pourrait alors
être imposée par `validateContent()`.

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

## Étape 8 : protection de `content:sync`

- **Mode simulation** (par exemple `--dry-run`) : affiche ce qui va être créé,
  modifié ou dépublié, **sans rien écrire en base**.
- **Confirmation** : quand la commande va dépublier un cours, elle le liste et
  demande une confirmation avant d'appliquer les changements (avec une option
  pour l'accepter d'avance dans un script, par exemple `--force`).

## Plus tard : autres catégories

- Cours de bureautique (catégorie `bureautique`) : ils demanderont d'autres
  types d'exercice que `code`, à ajouter à la contrainte de
  `level_exercises.type` par une migration.

