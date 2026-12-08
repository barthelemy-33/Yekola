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

## Règles de rédaction

Nos élèves sont des étudiants et des débutants francophones, souvent en RDC,
qui apprennent sur téléphone avec une connexion parfois lente.

- **Français simple.** Phrases courtes, un mot technique à la fois, défini la
  première fois qu'il apparaît. On tutoie l'élève. Pas d'anglicismes inutiles
  (« balise » plutôt que « tag »), mais on donne le mot anglais quand c'est
  celui qu'il verra dans le code (`head`, `body`…).
- **Leçons courtes, en petites étapes.** 3 à 6 étapes par leçon. Une étape =
  une seule idée : une courte explication (2 à 4 phrases), ou un exemple de
  code court (moins de 10 lignes). Une leçon se lit en 3 à 5 minutes.
- **Un QCM de 5 questions minimum** à la fin de chaque leçon (imposé par
  `validateContent()`). Les questions portent sur ce que la leçon vient
  d'enseigner, rien d'autre. Les mauvaises réponses sont plausibles, pas
  ridicules.
- **Au moins 2 questions de code par QCM** : compléter un code (la partie
  manquante est notée `___`), choisir le code qui donne un résultat, ou
  trouver l'erreur dans un code. Le moteur reste le même (QCM classique).
- **Les explications ne donnent jamais la réponse** : elles renvoient à une
  idée ou à une étape de la leçon (« Relis la troisième étape… »), sans
  définir ni traduire la bonne réponse, et sans la faire deviner par
  symétrie (« regarde la balise fermante déjà écrite ») (détails plus bas).
- **Tout le code est entre accents graves**, partout : étapes, questions,
  réponses, explications, consignes, libellés. Le front affiche le Markdown
  avec le HTML brut désactivé ; un code hors accents graves (`<p>`, `&lt;`)
  serait mal affiché ou interprété. Le champ `code` des exemples n'est pas
  concerné : il est affiché tel quel.
- **Des exemples proches du quotidien de nos élèves** : un marché de Kinshasa,
  une boutique de pagnes, une équipe de football (Léopards, TP Mazembe…), un
  menu de restaurant (pondu, fufu, liboke…), une école, une église, une
  annonce de mariage, des prix en francs congolais (FC). Des prénoms variés :
  Awa, Kevin, Grâce, Patient, Merveille, Christelle, Jonathan…
- **Exercices petits et réalisables.** Un exercice de fin de niveau se fait en
  10 à 15 minutes sur téléphone. Il ne vérifie que ce que le niveau a enseigné.
  - **8 à 10 vérifications**, qui couvrent les notions principales du niveau.
  - **Des vérifications précises**, annoncées dans la consigne : par exemple
    « un lien vers `contact.html` », pas seulement « un lien ».
  - **Une consigne courte** (2 à 4 phrases, ou une petite liste).
  - **Un code de départ à compléter** : le squelette est déjà écrit (et des
    commentaires montrent où écrire), pour éviter de taper beaucoup de code
    sur un clavier de téléphone.
- **Léger.** Pas d'image dans les leçons (le texte et le code suffisent) ;
  les exemples n'utilisent pas d'images externes.

## Règles techniques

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
  - À éviter aussi (définit la réponse) : « Une balise fermante reprend le nom
    de la balise, précédé d'une barre oblique. »
  - Mieux : « Relis la première étape : elle montre comment se forme une balise fermante. »
- **Le niveau débutant commence par une leçon `intro`**, les autres par un `rappel`.
- **Chaque leçon a au moins une étape et un QCM d'au moins 5 questions ;
  chaque niveau, un exercice.**
- **Vérifications des exercices** (type `ExerciseCheck` dans `app/types/content.ts`) :
  - HTML : `html_element_exists`, `html_element_count`, `html_element_text`, `html_attribute` ;
  - CSS : `css_rule_exists`, `css_property` (avec `values` : toutes les écritures
    acceptées, par exemple `['red', '#ff0000', '#f00']`). Le champ facultatif
    `media` (par exemple `'(min-width: 768px)'`) limite la vérification aux
    règles écrites dans ce `@media` ; sans `media`, seules comptent les règles
    écrites hors de tout `@media`. Un sélecteur vérifié s'écrit seul (`th`,
    pas `th, td`) ;
  - JS (logique uniquement, pas de DOM) : `js_function_returns`,
    `js_variable_equals`, `js_console_output`.

  Le `label` est montré à l'élève : il décrit l'objectif sans donner la solution.
  Le `hint` facultatif n'apparaît que si la vérification échoue.
- **Exercices CSS** : `previewHtml` (obligatoire) donne le HTML fixe sur lequel
  s'applique le CSS de l'élève (aperçu). Chaque sélecteur vérifié doit viser au
  moins un élément de cette page (les pseudo-classes d'état comme `:hover`, et
  les pseudo-éléments comme `::before`, sont ignorés pour cette recherche).
- **La solution doit réussir 100 % des vérifications**, sinon la synchronisation
  est refusée : c'est la garantie que les vérifications sont bien écrites.
- **Le code de départ ne doit pas réussir l'exercice** (score sous le seuil,
  70 % par défaut), sinon la synchronisation est refusée : l'élève ne doit pas
  pouvoir valider sans rien écrire.
- **Rien n'est jamais supprimé :** un cours, un niveau ou une leçon retiré des
  fichiers est dépublié. Une langue sans contenu (ou avec une liste vide)
  est ignorée.

## Commandes

```bash
node ace content:sync               # toutes les langues
node ace content:sync --language=fr # une seule langue
node ace content:sync --dry-run     # simulation : affiche les changements, n'écrit rien
node ace content:sync --force       # accepte d'avance les dépublications (scripts)
```

Avant de dépublier un cours, un niveau ou une leçon, la commande les liste
(avec le nombre d'élèves qui ont déjà de la progression dessus) et demande une
confirmation. Sans terminal interactif, il faut `--force`.

En cas d'erreur, toutes les erreurs sont listées et **rien n'est modifié**.
