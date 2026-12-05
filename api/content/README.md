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
  L'ordre des réponses est mélangé à l'affichage : la bonne réponse peut
  être à n'importe quelle place dans le fichier.
- **L'explication ne doit jamais donner la bonne réponse.** Elle est montrée
  même quand l'élève a raté le QCM (avec bon/faux par question, mais sans la
  bonne réponse), pour qu'il comprenne et réessaie. Elle explique la notion,
  pas la solution.
  - À éviter : « Correct : c'est `</p>` qui ferme le paragraphe. »
  - Mieux : « Une balise fermante reprend le nom de la balise, précédé d'une barre oblique. »
- **Le niveau débutant commence par une leçon `intro`**, les autres par un `rappel`.
- **Chaque leçon a au moins une étape et un QCM ; chaque niveau, un exercice.**
- **Vérifications des exercices** (type `ExerciseCheck` dans `app/types/content.ts`) :
  - HTML : `html_element_exists`, `html_element_count`, `html_element_text`, `html_attribute` ;
  - CSS : `css_rule_exists`, `css_property` (avec `values` : toutes les écritures
    acceptées, par exemple `['red', '#ff0000', '#f00']`) ;
  - JS (logique uniquement, pas de DOM) : `js_function_returns`,
    `js_variable_equals`, `js_console_output`.

  Le `label` est montré à l'élève : il décrit l'objectif sans donner la solution.
  Le `hint` facultatif n'apparaît que si la vérification échoue.
- **Exercices CSS** : `previewHtml` donne le HTML fixe sur lequel s'applique le
  CSS de l'élève (aperçu).
- **La solution doit réussir 100 % des vérifications**, sinon la synchronisation
  est refusée : c'est la garantie que les vérifications sont bien écrites.
- **Rien n'est jamais supprimé :** un cours, un niveau ou une leçon retiré des
  fichiers est dépublié. Une langue sans contenu (ou avec une liste vide)
  est ignorée.

## Commandes

```bash
node ace content:sync               # toutes les langues
node ace content:sync --language=fr # une seule langue
```

En cas d'erreur, toutes les erreurs sont listées et **rien n'est modifié**.
