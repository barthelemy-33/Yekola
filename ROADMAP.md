# Feuille de route du backend (MVP)

Le backend (`api/`) est terminé avant de commencer le frontend (`web/`).

| # | Étape | État |
|---|---|---|
| — | Authentification (session, CSRF, rate limiting, « se souvenir de moi ») | ✅ |
| — | Rôles utilisateur / admin, statistiques admin | ✅ |
| 1 | Tables des cours et de la progression, `content:sync` | ✅ |
| 2 | Onboarding (`GET` / `PUT /api/onboarding`) | ✅ |
| 3 | Langue, catalogue, inscription à un cours, contenu d'une leçon (lecture seule) | ✅ |
| 4 | Correction du QCM côté serveur (80 %), explications après correction | à faire |
| 5 | Exercices de fin de niveau : vérification automatique (70 %), saut de niveau | à faire |
| 6 | Service de progression : règles de verrouillage | à faire |
| 7 | Contenu réel des cours HTML, CSS et JavaScript | à faire |
| 8 | Finitions : stats admin enrichies, messages en français, revue de sécurité | à faire |

## Étape 6 : règles imposées au service de progression

Les règles de verrouillage sont décrites dans `CLAUDE.md`. Elles doivent être
appliquées **côté API**, pas seulement affichées par le front.

### Verrouillage sur `GET /api/lessons/:id`

- Une leçon verrouillée est refusée avec **`403` et le code `E_LOCKED`**.
- Ce contrôle s'ajoute à l'endroit indiqué par un commentaire dans
  `api/app/controllers/lessons_controller.ts`, **après** les contrôles
  existants, dans cet ordre :
  1. `401` : visiteur non connecté ;
  2. `404` : leçon inconnue, chaîne non publiée ou cours dans l'autre langue ;
  3. `403 E_NOT_ENROLLED` : connecté mais pas inscrit au cours ;
  4. **`403 E_LOCKED` : leçon verrouillée.**
- Les mêmes règles s'appliqueront à la soumission d'un QCM et d'un exercice.

### Vérification de toute la chaîne de publication

Le service vérifie que **toute la chaîne** est publiée : cours, niveau et leçon
(ou exercice). Un élément dont le cours ou le niveau n'est pas publié est
traité comme inexistant (`404`), même si lui-même est publié.

Seules les leçons publiées comptent pour calculer « la leçon suivante » et
« toutes les leçons du niveau sont terminées ».
