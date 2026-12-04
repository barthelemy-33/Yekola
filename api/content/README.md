# Contenu des cours

Le contenu des cours vit ici, dans des fichiers TypeScript versionnés avec git.
`node ace content:sync` met la base à jour à partir de ces fichiers.

## Organisation

```
content/
├── fr/
│   ├── courses.ts          # liste ORDONNÉE des cours publiés : ['html', 'css', 'js']
│   └── html/               # le nom du dossier est le slug du cours
│       ├── course.ts       # defineCourse({ title, description, icon })
│       ├── debutant.ts     # defineLevel({ title, lessons, exercise })
│       ├── intermediaire.ts
│       └── difficile.ts
└── en/
    └── courses.ts
```

Le format exact (types `CourseFile`, `LevelFile`…) est décrit dans
`app/types/content.ts`. `defineCourse()` et `defineLevel()` font vérifier ce
format par TypeScript pendant l'écriture.

## Règles

- **Les slugs sont des identifiants stables.** Ne renomme pas le slug d'une
  leçon déjà publiée : la synchronisation y verrait une nouvelle leçon, et
  la progression des apprenants resterait sur l'ancienne (dépubliée).
- **L'ordre des tableaux donne les positions** (leçons, étapes, questions, réponses).
- **Chaque question a exactement une bonne réponse** (`correct: true`).
- **Le niveau débutant commence par une leçon `intro`**, les autres par un `rappel`.
- **Chaque leçon a au moins une étape et un QCM ; chaque niveau, un exercice.**
- **Rien n'est jamais supprimé :** un cours, un niveau ou une leçon retiré des
  fichiers est dépublié. Une langue sans contenu (ou avec une liste vide)
  est ignorée.

## Commandes

```bash
node ace content:sync               # toutes les langues
node ace content:sync --language=fr # une seule langue
```

En cas d'erreur, toutes les erreurs sont listées et **rien n'est modifié**.
