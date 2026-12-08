import { defineLevel } from '#services/content/define'

/**
 * Cours CSS, niveau difficile : des pages modernes et adaptables.
 * Fil rouge des exemples : le site de l'école Les Étoiles.
 */
export default defineLevel({
  title: 'Des pages modernes et adaptables',
  lessons: [
    // 1
    {
      slug: 'rappel-du-niveau-intermediaire',
      kind: 'rappel',
      title: 'Rappel du niveau intermédiaire',
      steps: [
        {
          type: 'explication',
          content:
            'Révisons l’essentiel : le modèle de boîte (contenu, padding, bordure, marge), flexbox et la spécificité.',
        },
        {
          type: 'exemple',
          content: 'Des tailles prévisibles, et de l’espace autour des fiches :',
          code: `* {
  box-sizing: border-box;
}

.carte {
  padding: 16px;
  margin-bottom: 24px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content: 'Un menu en flexbox, qui passe à la ligne si la place manque :',
          code: `.menu {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Rappel sur la spécificité : un identifiant pèse plus qu’une classe, qui pèse plus qu’une balise. À égalité de poids, la dernière règle écrite gagne.',
        },
        {
          type: 'explication',
          content:
            'Dans ce dernier niveau, tu vas adapter tes pages à toutes les tailles d’écran, construire des grilles, utiliser des variables et des animations douces, et soigner l’accessibilité visuelle.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour mettre de l’espace entre le contenu et la bordure : `.carte { ___: 16px; }`',
          explanation: 'Revois la leçon « Le modèle de boîte » du niveau intermédiaire.',
          options: [
            { label: '`padding`', correct: true },
            { label: '`margin`' },
            { label: '`gap`' },
          ],
        },
        {
          question:
            'Avec `box-sizing: border-box; width: 300px; padding: 20px;`, quelle est la largeur totale ?',
          explanation: 'Revois la leçon « Des tailles prévisibles ».',
          options: [
            { label: '300 pixels', correct: true },
            { label: '340 pixels' },
            { label: '260 pixels' },
          ],
        },
        {
          question: 'Quelle règle place les éléments de `.menu` côte à côte, espacés de 8 pixels ?',
          explanation: 'Revois les leçons sur flexbox.',
          options: [
            { label: '`.menu { display: flex; gap: 8px; }`', correct: true },
            { label: '`.menu { display: block; gap: 8px; }`' },
            { label: '`.menu { flex: 8px; }`' },
          ],
        },
        {
          question:
            'Pour `<p class="prix">`, de quelle couleur est le texte ? `.prix { color: green; } p { color: navy; }`',
          explanation: 'Revois la leçon « Quelle règle gagne ? ».',
          options: [
            { label: 'Vert', correct: true },
            { label: 'Bleu marine' },
            { label: 'Un mélange des deux' },
          ],
        },
        {
          question:
            'Sur téléphone, les fiches restent sur une seule ligne et deviennent minuscules : `.cartes { display: flex; }`. Que manque-t-il ?',
          explanation: 'Revois la leçon « Flexbox : espacer et passer à la ligne ».',
          options: [
            { label: '`flex-wrap: wrap`', correct: true },
            { label: '`gap: 0`' },
            { label: '`flex-direction: row`' },
          ],
        },
      ],
    },

    // 2
    {
      slug: 'penser-telephone-d-abord',
      kind: 'lecon',
      title: 'Penser téléphone d’abord',
      steps: [
        {
          type: 'explication',
          content:
            'Un site **responsive** (adaptatif) s’adapte à la taille de l’écran : téléphone, tablette, ordinateur. C’est la même page HTML, avec une mise en page différente selon la place disponible.',
        },
        {
          type: 'explication',
          content:
            'La plupart de nos visiteurs utilisent un téléphone. On écrit donc d’abord le CSS **pour le petit écran** : une seule colonne, du texte lisible, des zones faciles à toucher. C’est l’approche **mobile first** (« le téléphone d’abord »).',
        },
        {
          type: 'explication',
          content:
            'Ensuite seulement, on **ajoute** des règles pour les écrans plus larges : deux colonnes, un menu sur une ligne… Elles s’ajoutent par-dessus les règles du téléphone. Tu verras comment dans la prochaine leçon.',
        },
        {
          type: 'explication',
          content:
            'N’oublie pas la ligne `<meta name="viewport" content="width=device-width, initial-scale=1">` dans le HTML. Sans elle, le navigateur du téléphone affiche la page comme sur un grand écran, puis la rétrécit : ton CSS pour téléphone ne s’applique pas comme prévu.',
        },
        {
          type: 'explication',
          content:
            'Pour tester, réduis la largeur de la fenêtre sur ordinateur, ou utilise le **mode appareil** des outils de développement, qui imite un écran de téléphone. Et teste aussi sur un vrai téléphone.',
        },
      ],
      quiz: [
        {
          question: 'Que veut dire « mobile first » ?',
          explanation: 'Relis la deuxième et la troisième étape.',
          options: [
            {
              label:
                'Écrire d’abord le CSS pour le téléphone, puis ajouter des règles pour les grands écrans',
              correct: true,
            },
            { label: 'Faire un site seulement pour téléphone' },
            { label: 'Faire deux sites différents' },
          ],
        },
        {
          question:
            'Complète la ligne indispensable pour le téléphone : `<meta name="viewport" content="width=___, initial-scale=1">`',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`device-width`', correct: true },
            { label: '`mobile`' },
            { label: '`100%`' },
          ],
        },
        {
          question:
            'Avec l’approche « téléphone d’abord », quelle règle écrit-on d’abord pour la liste des fiches ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`.cartes { display: flex; flex-direction: column; }`', correct: true },
            { label: '`.cartes { display: flex; width: 1200px; }`' },
            { label: '`.cartes { display: none; }`' },
          ],
        },
        {
          question:
            'La page de Kevin reste minuscule sur téléphone, malgré son CSS. Que lui manque-t-il sûrement ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'La ligne `<meta name="viewport" …>` dans le `<head>`', correct: true },
            { label: 'Une règle `body { font-size: 1px; }`' },
            { label: 'Un `<div>` autour de la page' },
          ],
        },
        {
          question: 'Que veut dire « responsive » ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'La page s’adapte à la taille de l’écran', correct: true },
            { label: 'La page répond aux messages' },
            { label: 'La page charge vite' },
          ],
        },
      ],
    },

    // 3
    {
      slug: 'les-media-queries',
      kind: 'lecon',
      title: 'Les media queries',
      steps: [
        {
          type: 'explication',
          content:
            'Une **media query** (requête média) applique des règles CSS **seulement si** une condition est vraie, par exemple « l’écran fait au moins 768 pixels de large ». Elle s’écrit avec `@media`.',
        },
        {
          type: 'exemple',
          content:
            'Sur téléphone, les fiches sont en colonne. À partir de 768 pixels de large, elles passent en ligne :',
          code: `.cartes {
  display: flex;
  flex-direction: column;
}
@media (min-width: 768px) {
  .cartes { flex-direction: row; }
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            '`min-width: 768px` veut dire « au moins 768 pixels de large ». Les règles placées dans les accolades de `@media` s’ajoutent aux autres ; comme elles sont écrites **après**, elles gagnent à égalité de poids.',
        },
        {
          type: 'explication',
          content:
            'Avec l’approche « téléphone d’abord », on utilise surtout `min-width` : les règles de base valent pour le téléphone, et chaque `@media (min-width: …)` ajoute des réglages pour les écrans plus larges. `max-width` fait l’inverse : « au plus tant de pixels ».',
        },
        {
          type: 'explication',
          content:
            'Ces largeurs de passage s’appellent des **points de rupture**. Choisis-les selon ton contenu, là où la mise en page commence à mal rendre ; `600px` et `768px` sont des valeurs courantes.',
        },
        {
          type: 'explication',
          content:
            'Attention à l’écriture : `@media`, la condition entre parenthèses, puis des accolades qui contiennent des **règles complètes**, avec leurs sélecteurs. `@media (min-width: 768px) { flex-direction: row; }` ne marche pas : il manque le sélecteur.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour appliquer des règles à partir de 768 pixels de large : `@media (___: 768px) { … }`',
          explanation: 'Relis la troisième et la quatrième étape.',
          options: [
            { label: '`min-width`', correct: true },
            { label: '`max-width`' },
            { label: '`width-min`' },
            { label: '`screen`' },
          ],
        },
        {
          question:
            'Pourquoi cette media query ne fait-elle rien ? `@media (min-width: 768px) { flex-direction: row; }`',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label: 'Il manque le sélecteur : il faut une règle complète dans les accolades',
              correct: true,
            },
            { label: 'Il faut `max-width`' },
            { label: '`768px` est trop grand' },
          ],
        },
        {
          question:
            'Avec `.titre { font-size: 1.5rem; }` puis `@media (min-width: 600px) { .titre { font-size: 2rem; } }`, quelle taille sur un téléphone de 360 pixels de large ?',
          explanation: 'Relis la troisième étape : la condition est-elle vraie sur ce téléphone ?',
          options: [
            { label: '`1.5rem`', correct: true },
            { label: '`2rem`' },
            { label: 'Aucune des deux' },
          ],
        },
        {
          question:
            'Avec « téléphone d’abord », quelle media query place les fiches en ligne sur les grands écrans ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label: '`@media (min-width: 768px) { .cartes { flex-direction: row; } }`',
              correct: true,
            },
            { label: '`@media (max-width: 768px) { .cartes { flex-direction: row; } }`' },
            { label: '`@media { .cartes { flex-direction: row; } }`' },
          ],
        },
        {
          question: 'Comment choisir un point de rupture ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            {
              label: 'Selon le contenu, là où la mise en page commence à mal rendre',
              correct: true,
            },
            { label: 'Toujours à 1000 pixels' },
            { label: 'Selon la marque du téléphone' },
          ],
        },
        {
          question:
            'À sélecteur égal, pourquoi les règles d’un `@media` écrit à la fin gagnent-elles sur les règles de base ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Elles sont écrites après, à égalité de poids', correct: true },
            { label: 'Un `@media` pèse toujours plus' },
            { label: 'Elles sont toujours `!important`' },
          ],
        },
      ],
    },

    // 4
    {
      slug: 'les-unites-d-ecran',
      kind: 'lecon',
      title: 'Les unités d’écran',
      steps: [
        {
          type: 'explication',
          content:
            'Tu connais `px`, `rem`, `em` et `%`. D’autres unités se basent sur la taille de la **fenêtre** du navigateur, la zone d’affichage qu’on appelle le *viewport*.',
        },
        {
          type: 'explication',
          content:
            '`vw` vaut 1 % de la **largeur** de la fenêtre : `100vw`, c’est toute la largeur. `vh` vaut 1 % de sa **hauteur**.',
        },
        {
          type: 'exemple',
          content:
            'Une bannière d’au moins la moitié de la hauteur de l’écran (`min-height` est la hauteur minimale) :',
          code: `.banniere {
  min-height: 50vh;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Attention sur téléphone : la barre d’adresse apparaît et disparaît. `vh` se base sur la hauteur quand elle est cachée : quand elle s’affiche, le bas du contenu peut être masqué. Les unités `svh` (la plus petite hauteur) et `dvh` (une hauteur qui suit la barre) corrigent ce problème.',
        },
        {
          type: 'explication',
          content:
            'Ne règle pas la taille du texte en `vw` seul : sur un téléphone, le texte deviendrait minuscule, et il ne suivrait plus la taille de texte choisie par le visiteur. Garde `rem` pour le texte.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour une bannière d’au moins la moitié de la hauteur de l’écran : `.banniere { min-height: 50___; }`',
          explanation: 'Relis la deuxième étape.',
          options: [{ label: '`vh`', correct: true }, { label: '`vw`' }, { label: '`px`' }],
        },
        {
          question: 'Sur un écran de 400 pixels de large, combien mesure `width: 50vw` ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '200 pixels', correct: true },
            { label: '50 pixels' },
            { label: '400 pixels' },
          ],
        },
        {
          question: 'Pourquoi éviter `p { font-size: 3vw; }` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label:
                'Le texte serait minuscule sur téléphone, et ne suivrait plus les réglages du visiteur',
              correct: true,
            },
            { label: 'L’unité `vw` est interdite pour le texte' },
            { label: 'Le texte serait trop grand partout' },
          ],
        },
        {
          question:
            'Quelle unité suit la hauteur de l’écran, même quand la barre d’adresse du téléphone apparaît ou disparaît ?',
          explanation: 'Relis la quatrième étape.',
          options: [{ label: '`dvh`', correct: true }, { label: '`vw`' }, { label: '`rem`' }],
        },
        {
          question: 'À quoi correspond `1vw` ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '1 % de la largeur de la fenêtre', correct: true },
            { label: '1 pixel' },
            { label: '1 % de la largeur du parent' },
          ],
        },
      ],
    },

    // 5
    {
      slug: 'grid-la-grille',
      kind: 'lecon',
      title: 'Grid : la grille',
      steps: [
        {
          type: 'explication',
          content:
            '**Grid** (la grille) place les éléments en **lignes et en colonnes à la fois**, comme les cases d’un tableau, mais pour la mise en page. Flexbox, lui, travaille surtout dans **une seule direction** : une ligne ou une colonne.',
        },
        {
          type: 'exemple',
          content:
            'Comme flexbox, grid s’active sur le **conteneur** : ses enfants directs se placent dans une grille de 3 colonnes de 200 pixels.',
          code: `.galerie {
  display: grid;
  grid-template-columns: 200px 200px 200px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            '`grid-template-columns` donne la **largeur de chaque colonne**, séparées par des espaces : trois valeurs, trois colonnes. Les éléments remplissent les cases dans l’ordre, de gauche à droite, puis passent tout seuls à la ligne suivante.',
        },
        {
          type: 'explication',
          content:
            'Les lignes se créent **automatiquement** quand il y a plus d’éléments que de cases : avec 3 colonnes et 7 photos, la grille a 3 lignes, et la dernière n’a qu’une photo.',
        },
        {
          type: 'explication',
          content:
            'Des colonnes en pixels fixes posent le même problème qu’une largeur fixe : sur un téléphone, 3 colonnes de 200 pixels débordent. La prochaine leçon montre des colonnes **souples**, qui se partagent la place disponible.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour activer la grille : `.galerie { display: ___; grid-template-columns: 150px 150px; }`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`grid`', correct: true },
            { label: '`flex`' },
            { label: '`table`' },
            { label: '`block`' },
          ],
        },
        {
          question: 'Combien de colonnes crée `grid-template-columns: 100px 200px 100px 50px;` ?',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '4', correct: true }, { label: '1' }, { label: '450' }],
        },
        {
          question: 'Une grille a 3 colonnes et contient 7 photos. Combien a-t-elle de lignes ?',
          explanation: 'Relis la quatrième étape.',
          options: [{ label: '3', correct: true }, { label: '2' }, { label: '7' }],
        },
        {
          question:
            'Awa écrit `.photo { display: grid; }` sur chaque photo, mais elles restent les unes sous les autres. Pourquoi ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            {
              label: '`display: grid` doit aller sur le conteneur des photos',
              correct: true,
            },
            { label: 'Il manque `flex-wrap: wrap`' },
            { label: 'Il faut `display: block`' },
          ],
        },
        {
          question: 'Quelle est la principale différence entre grid et flexbox ?',
          explanation: 'Relis la première étape.',
          options: [
            {
              label:
                'Grid place en lignes et en colonnes à la fois ; flexbox surtout dans une seule direction',
              correct: true,
            },
            { label: 'Il n’y a aucune différence' },
            { label: 'Flexbox ne marche pas sur téléphone' },
          ],
        },
        {
          question: 'Pourquoi éviter 3 colonnes de 200 pixels sur un téléphone ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Elles débordent d’un écran étroit', correct: true },
            { label: 'Elles sont trop petites' },
            { label: 'Grid ne marche pas sur téléphone' },
          ],
        },
      ],
    },

    // 6
    {
      slug: 'grid-colonnes-souples',
      kind: 'lecon',
      title: 'Grid : des colonnes souples',
      steps: [
        {
          type: 'explication',
          content:
            'L’unité `fr` (*fraction*) partage l’espace **libre** de la grille. `1fr 1fr` donne deux colonnes égales ; `2fr 1fr`, une colonne deux fois plus large que l’autre.',
        },
        {
          type: 'exemple',
          content: 'Le contenu principal à gauche (deux parts), un encadré à droite (une part) :',
          code: `.page {
  display: grid;
  grid-template-columns: 2fr 1fr;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content: '`repeat(3, 1fr)` est un raccourci pour `1fr 1fr 1fr` : trois colonnes égales.',
          code: `.galerie {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content:
            'Comme en flexbox, `gap` espace les cases, entre les lignes et entre les colonnes :',
          code: `.galerie {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'On peut mélanger les unités : `grid-template-columns: 200px 1fr` donne une colonne fixe de 200 pixels, et une colonne qui prend tout le reste.',
        },
      ],
      quiz: [
        {
          question: 'Complète pour 4 colonnes égales : `grid-template-columns: repeat(___, 1fr);`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`4`', correct: true },
            { label: '`1fr`' },
            { label: '`4fr`' },
            { label: '`4px`' },
          ],
        },
        {
          question:
            'Avec `grid-template-columns: 2fr 1fr;`, dans une grille de 600 pixels sans espace entre les cases, quelle largeur a la première colonne ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: '400 pixels', correct: true },
            { label: '300 pixels' },
            { label: '200 pixels' },
          ],
        },
        {
          question: 'Quelle déclaration crée deux colonnes égales ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`grid-template-columns: 1fr 1fr;`', correct: true },
            { label: '`grid-template-columns: 2fr;`' },
            { label: '`grid-template-columns: 1fr, 1fr;`' },
          ],
        },
        {
          question:
            'Pourquoi cette déclaration est-elle ignorée ? `grid-template-columns: repeat(3 1fr);`',
          explanation: 'Relis l’exemple de la troisième étape.',
          options: [
            { label: 'Il manque la virgule entre `3` et `1fr`', correct: true },
            { label: 'Il faut écrire `3fr`' },
            { label: '`repeat` n’existe pas' },
          ],
        },
        {
          question: 'Que donne `grid-template-columns: 200px 1fr;` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label: 'Une colonne fixe de 200 pixels, et une colonne qui prend le reste',
              correct: true,
            },
            { label: 'Deux colonnes de 200 pixels' },
            { label: 'Une seule colonne' },
          ],
        },
      ],
    },

    // 7
    {
      slug: 'une-grille-qui-s-adapte',
      kind: 'lecon',
      title: 'Une grille qui s’adapte seule',
      steps: [
        {
          type: 'explication',
          content:
            'Avec `auto-fit` et `minmax()`, une grille choisit **toute seule** son nombre de colonnes selon la place disponible, sans media query.',
        },
        {
          type: 'exemple',
          content: 'Des fiches d’au moins 200 pixels, autant que la place le permet :',
          code: `.galerie {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            '`minmax(200px, 1fr)` veut dire : chaque colonne mesure **au moins** 200 pixels, et **au plus** une part de l’espace libre. `auto-fit` crée **autant de colonnes que possible** en respectant ce minimum.',
        },
        {
          type: 'explication',
          content:
            'Résultat : une seule colonne sur un téléphone de 360 pixels de large, trois sur une tablette, cinq ou six sur un grand écran. La même règle sert partout.',
        },
        {
          type: 'explication',
          content:
            'Attention : si l’écran est plus étroit que le minimum (moins de 200 pixels ici), la colonne déborde. Choisis un minimum raisonnable, comme `150px` ou `200px`.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour des fiches d’au moins 250 pixels : `grid-template-columns: repeat(auto-fit, minmax(___, 1fr));`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`250px`', correct: true },
            { label: '`1fr`' },
            { label: '`250`' },
            { label: '`auto`' },
          ],
        },
        {
          question:
            'Avec `repeat(auto-fit, minmax(200px, 1fr))` et `gap: 16px`, combien de colonnes sur un téléphone de 360 pixels de large ?',
          explanation: 'Relis la quatrième étape.',
          options: [{ label: '1', correct: true }, { label: '2' }, { label: '3' }],
        },
        {
          question: 'Quelle déclaration crée une grille qui choisit seule son nombre de colonnes ?',
          explanation: 'Relis la première étape et l’exemple de la deuxième.',
          options: [
            {
              label: '`grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));`',
              correct: true,
            },
            { label: '`grid-template-columns: repeat(3, 200px);`' },
            { label: '`grid-template-columns: auto;`' },
          ],
        },
        {
          question: 'Que veut dire `minmax(200px, 1fr)` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            {
              label: 'Au moins 200 pixels, et au plus une part de l’espace libre',
              correct: true,
            },
            { label: 'Exactement 200 pixels' },
            { label: 'Au plus 200 pixels' },
          ],
        },
        {
          question:
            'Cette grille a-t-elle besoin d’une media query pour changer de nombre de colonnes ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Non, elle s’adapte seule', correct: true },
            { label: 'Oui, une par taille d’écran' },
            { label: 'Oui, toujours deux' },
          ],
        },
      ],
    },

    // 8
    {
      slug: 'le-positionnement',
      kind: 'lecon',
      title: 'Le positionnement',
      steps: [
        {
          type: 'explication',
          content:
            '`position` permet de sortir un élément de sa place normale. Par défaut, il vaut `static` : l’élément suit le flux de la page.',
        },
        {
          type: 'explication',
          content:
            '`position: relative` décale l’élément par rapport à sa place normale, avec `top`, `right`, `bottom` ou `left`. La place qu’il occupait reste réservée. Surtout, il sert de **repère** aux éléments qu’il contient quand ils sont en position absolue.',
        },
        {
          type: 'exemple',
          content: 'Un badge « Nouveau » dans le coin en haut à droite de la carte :',
          code: `.carte {
  position: relative;
}

.badge {
  position: absolute;
  top: 8px;
  right: 8px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            '`position: absolute` **retire** l’élément du flux : les autres éléments font comme s’il n’existait pas. Il se place par rapport au plus proche ancêtre **positionné** (ici, la carte en `relative`).',
        },
        {
          type: 'exemple',
          content:
            '`sticky` : l’en-tête défile normalement, puis **reste collé** en haut de l’écran quand il l’atteint. Il faut indiquer `top` :',
          code: `header {
  position: sticky;
  top: 0;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Utilise le positionnement avec modération : pour la mise en page générale, flexbox et grid sont plus simples et s’adaptent mieux. Et un en-tête collant prend de la place sur un petit écran : garde-le peu haut.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour que l’en-tête reste collé en haut quand on fait défiler : `header { position: ___; top: 0; }`',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: '`sticky`', correct: true },
            { label: '`relative`' },
            { label: '`absolute`' },
            { label: '`static`' },
          ],
        },
        {
          question:
            'Le badge de Christelle se place en haut de la page, et pas en haut de sa carte. Que manque-t-il ? `.badge { position: absolute; top: 8px; right: 8px; }`',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`position: relative` sur la carte', correct: true },
            { label: '`position: sticky` sur le badge' },
            { label: '`display: flex` sur le badge' },
          ],
        },
        {
          question:
            'Quelle règle décale un élément de 10 pixels vers le bas, en gardant sa place réservée ?',
          explanation: 'Relis la première et la deuxième étape.',
          options: [
            { label: '`.note { position: relative; top: 10px; }`', correct: true },
            { label: '`.note { position: static; top: 10px; }`' },
            { label: '`.note { top: 10px; }`' },
          ],
        },
        {
          question: 'Que devient la place d’un élément en `position: absolute` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Les autres éléments font comme s’il n’existait pas', correct: true },
            { label: 'Elle reste réservée' },
            { label: 'Elle double' },
          ],
        },
        {
          question: 'Quelle est la valeur par défaut de `position` ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`static`', correct: true },
            { label: '`relative`' },
            { label: '`absolute`' },
          ],
        },
      ],
    },

    // 9
    {
      slug: 'les-variables-css',
      kind: 'lecon',
      title: 'Les variables CSS',
      steps: [
        {
          type: 'explication',
          content:
            'Une **variable CSS** (on dit aussi *propriété personnalisée*) donne un **nom** à une valeur, pour la réutiliser partout. Son nom commence par deux tirets : `--couleur-principale`.',
        },
        {
          type: 'exemple',
          content:
            'On les déclare souvent dans `:root`, qui vise l’élément racine de la page (`<html>`) : elles valent alors partout.',
          code: `:root {
  --couleur-principale: #1e6091;
  --espace: 16px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content: '`var()` lit la valeur de la variable :',
          code: `header {
  background-color: var(--couleur-principale);
  padding: var(--espace);
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'L’avantage : pour changer la couleur du site, tu modifies **une seule ligne**. Plus d’erreur en recopiant un code comme `#1e6091` à vingt endroits.',
        },
        {
          type: 'explication',
          content:
            'Les noms de variables sont **sensibles à la casse** : `--Couleur` et `--couleur` sont deux variables différentes. Et une variable s’hérite : déclarée sur un élément, elle vaut aussi pour tout ce qu’il contient.',
        },
        {
          type: 'explication',
          content:
            '`var()` accepte une valeur de secours, utilisée si la variable n’existe pas : `var(--couleur-principale, navy)`. Attention : une variable ne marche pas dans la condition d’un `@media` : `@media (min-width: var(--large))` ne fonctionne pas.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour utiliser la variable : `h1 { color: ___(--couleur-principale); }`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`var`', correct: true },
            { label: '`use`' },
            { label: '`get`' },
            { label: '`$`' },
          ],
        },
        {
          question:
            'Pourquoi ce code ne crée-t-il pas de variable ? `:root { -couleur: #1e6091; }`',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Le nom d’une variable commence par deux tirets', correct: true },
            { label: 'Il manque `var`' },
            { label: '`:root` n’existe pas' },
          ],
        },
        {
          question: 'Quelle déclaration crée une variable valable dans toute la page ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`:root { --espace: 16px; }`', correct: true },
            { label: '`:root { espace: 16px; }`' },
            { label: '`:root { var(--espace): 16px; }`' },
          ],
        },
        {
          question:
            'Avec `:root { --couleur: green; }` et `p { color: var(--Couleur, navy); }`, de quelle couleur sont les paragraphes ?',
          explanation: 'Relis les deux dernières étapes.',
          options: [
            { label: 'Bleu marine (`navy`)', correct: true },
            { label: 'Vert (`green`)' },
            { label: 'Noir' },
          ],
        },
        {
          question: 'Quel est le principal avantage des variables ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Changer une valeur à un seul endroit', correct: true },
            { label: 'Rendre la page plus rapide' },
            { label: 'Remplacer le HTML' },
          ],
        },
      ],
    },

    // 10
    {
      slug: 'des-images-adaptees',
      kind: 'lecon',
      title: 'Des images adaptées',
      steps: [
        {
          type: 'explication',
          content:
            'Rappel du niveau intermédiaire : `max-width: 100%` empêche une image de déborder de son conteneur. Ajoute `height: auto` pour qu’elle garde ses proportions quand le HTML lui donne une hauteur.',
        },
        {
          type: 'exemple',
          content: 'La règle de base pour toutes les images :',
          code: `img {
  max-width: 100%;
  height: auto;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            '`aspect-ratio` impose une **proportion** à une boîte : `16 / 9` (le format vidéo) ou `1 / 1` (un carré). La hauteur se calcule à partir de la largeur.',
        },
        {
          type: 'exemple',
          content: 'Des photos carrées, toutes de la même taille, dans une galerie :',
          code: `.galerie img {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            '`object-fit` dit comment l’image remplit sa boîte : `cover` la **recadre** pour remplir toute la boîte sans la déformer ; `contain` la montre **en entier**, quitte à laisser des bandes vides ; `fill` (par défaut) l’**étire**, ce qui peut la déformer.',
        },
        {
          type: 'explication',
          content:
            'Garde des images légères : une photo de 4000 pixels de large, affichée à 300 pixels par CSS, se télécharge quand même en entier. Redimensionne et compresse tes images avant de les mettre en ligne.',
        },
      ],
      quiz: [
        {
          question: 'Complète pour recadrer l’image sans la déformer : `img { object-fit: ___; }`',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: '`cover`', correct: true },
            { label: '`fill`' },
            { label: '`crop`' },
            { label: '`contain`' },
          ],
        },
        {
          question: 'Quelle règle donne des vignettes au format 16/9 ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`.video { aspect-ratio: 16 / 9; }`', correct: true },
            { label: '`.video { aspect-ratio: 16px 9px; }`' },
            { label: '`.video { ratio: 16 / 9; }`' },
          ],
        },
        {
          question:
            'Les photos de la galerie de Patient sont aplaties : `img { width: 100%; height: 200px; }`. Que peut-il ajouter ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: '`object-fit: cover`, pour recadrer au lieu d’étirer', correct: true },
            { label: '`max-width: 200px`' },
            { label: '`display: none`' },
          ],
        },
        {
          question:
            'Une photo de 4000 pixels, affichée à 300 pixels par CSS, se télécharge-t-elle en petit ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Non, elle se télécharge en entier', correct: true },
            { label: 'Oui, le CSS la réduit avant' },
            { label: 'Oui, mais seulement sur téléphone' },
          ],
        },
        {
          question: 'Que fait `object-fit: contain` ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            {
              label: 'Il montre toute l’image, quitte à laisser des bandes vides',
              correct: true,
            },
            { label: 'Il recadre l’image' },
            { label: 'Il étire l’image' },
          ],
        },
      ],
    },

    // 11
    {
      slug: 'les-transitions',
      kind: 'lecon',
      title: 'Les transitions',
      steps: [
        {
          type: 'explication',
          content:
            'Sans transition, un changement de style (au survol, au focus) est **immédiat**. Une **transition** le rend progressif, sur une durée choisie.',
        },
        {
          type: 'exemple',
          content: 'Le fond du lien change en 0,3 seconde :',
          code: `a {
  background-color: #ffffff;
  transition: background-color 0.3s;
}

a:focus {
  background-color: #ffe4a8;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            '`transition` s’écrit sur l’élément **normal** (ici `a`), pas seulement sur `a:focus` : la transition joue alors dans les deux sens, à l’arrivée et au départ du focus. On indique la **propriété** à animer, puis la **durée**, en secondes (`s`) ou en millisecondes (`ms`).',
        },
        {
          type: 'explication',
          content:
            'On peut ajouter une **courbe** de vitesse : `ease` (par défaut, plus lente au début et à la fin), `linear` (vitesse constante), `ease-in` ou `ease-out`. Par exemple, `transition: background-color 0.3s ease-out`.',
        },
        {
          type: 'explication',
          content:
            'Reste sobre : une transition courte, autour de 0,2 ou 0,3 seconde, suffit. Trop longue, elle donne l’impression que le site est lent. Et certaines propriétés ne s’animent pas par défaut : `display`, par exemple, change d’un coup.',
        },
      ],
      quiz: [
        {
          question: 'Complète pour une transition de 0,2 seconde : `transition: color ___;`',
          explanation:
            'Relis la troisième étape, et souviens-toi de l’écriture des décimales en CSS.',
          options: [
            { label: '`0.2s`', correct: true },
            { label: '`0,2s`' },
            { label: '`0.2`' },
            { label: '`2s`' },
          ],
        },
        {
          question:
            'La transition de Kevin joue à l’arrivée du focus, mais pas au départ : `a:focus { background-color: #ffe4a8; transition: background-color 0.3s; }`. Pourquoi ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`transition` doit aussi être sur `a`, l’élément normal', correct: true },
            { label: 'Il manque `ease`' },
            { label: 'La durée est trop courte' },
          ],
        },
        {
          question: 'Quelle déclaration anime la couleur de fond en 300 millisecondes ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`transition: background-color 300ms;`', correct: true },
            { label: '`transition: background-color 300;`' },
            { label: '`transition-color: 300ms;`' },
          ],
        },
        {
          question: 'Quelle courbe donne une vitesse constante ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`linear`', correct: true },
            { label: '`ease`' },
            { label: '`ease-in`' },
          ],
        },
        {
          question: 'Quelle durée convient à une transition sur un bouton ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Environ 0,2 seconde', correct: true },
            { label: '3 secondes' },
            { label: '10 secondes' },
          ],
        },
      ],
    },

    // 12
    {
      slug: 'ombres-et-degrades',
      kind: 'lecon',
      title: 'Ombres et dégradés',
      steps: [
        {
          type: 'exemple',
          content: '`box-shadow` ajoute une **ombre** autour de la boîte :',
          code: `.carte {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Les valeurs, dans l’ordre : le décalage **horizontal** (`0`), le décalage **vertical** (`2px`, vers le bas), le **flou** (`6px`), puis la couleur, qu’on peut aussi écrire en premier. `rgba()` est comme `rgb()`, avec une quatrième valeur : l’**opacité**, de `0` (transparent) à `1` (opaque).',
        },
        {
          type: 'explication',
          content:
            'Une ombre légère et floue donne un effet naturel. Une ombre noire et nette paraît vite lourde.',
        },
        {
          type: 'exemple',
          content:
            '`linear-gradient()` crée un **dégradé** entre deux couleurs ou plus. C’est une image : elle s’écrit avec `background-image` (ou `background`), pas avec `background-color`.',
          code: `header {
  background-image: linear-gradient(#1e6091, #0f3d5e);
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Par défaut, le dégradé va de **haut en bas**. On peut donner une direction : `linear-gradient(to right, #1e6091, #0f3d5e)` va de gauche à droite.',
        },
        {
          type: 'explication',
          content:
            'Vérifie que le texte reste lisible sur **toutes** les parties du dégradé : le contraste doit être suffisant partout, pas seulement d’un côté.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour un dégradé de gauche à droite : `background-image: linear-gradient(___, #1e6091, #0f3d5e);`',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: '`to right`', correct: true },
            { label: '`right`' },
            { label: '`horizontal`' },
          ],
        },
        {
          question:
            'Pourquoi ce dégradé n’apparaît-il pas ? `header { background-color: linear-gradient(#1e6091, #0f3d5e); }`',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label: 'Un dégradé est une image : il faut `background-image`',
              correct: true,
            },
            { label: 'Il faut trois couleurs' },
            { label: 'Il manque `to bottom`' },
          ],
        },
        {
          question:
            'Dans `box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);`, quelle valeur donne le flou ?',
          explanation: 'Relis la deuxième étape.',
          options: [{ label: '`8px`', correct: true }, { label: '`4px`' }, { label: '`0.3`' }],
        },
        {
          question: 'Que règle la quatrième valeur de `rgba()` ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: 'L’opacité, de 0 à 1', correct: true },
            { label: 'La luminosité' },
            { label: 'Le flou' },
          ],
        },
        {
          question: 'Que faut-il vérifier quand on met du texte sur un dégradé ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Que le contraste est suffisant sur toutes les parties', correct: true },
            { label: 'Que le dégradé a trois couleurs' },
            { label: 'Rien de particulier' },
          ],
        },
      ],
    },

    // 13
    {
      slug: 'accessibilite-visuelle',
      kind: 'lecon',
      title: 'Accessibilité visuelle',
      steps: [
        {
          type: 'explication',
          content:
            'Une belle page doit rester **utilisable par tous**. Trois points à vérifier avant de publier : le contraste, le focus visible et le mouvement.',
        },
        {
          type: 'explication',
          content:
            '**Le contraste** : au moins 4,5 pour 1 entre un texte courant et son fond (3 pour 1 pour un grand texte : au moins 18 points, ou 14 points en gras). Et ne transmets jamais une information **seulement par la couleur** : un champ en erreur a aussi un message écrit, pas seulement une bordure rouge.',
        },
        {
          type: 'exemple',
          content:
            '**Le focus visible** : `:focus-visible` s’applique quand le navigateur juge utile de montrer le focus, par exemple au clavier. `outline-offset` écarte le contour de l’élément.',
          code: `a:focus-visible,
button:focus-visible {
  outline: 3px solid #ffbf47;
  outline-offset: 2px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            '**Le mouvement** : certaines personnes, par exemple celles qui ont des troubles de l’équilibre (troubles vestibulaires), sont gênées, voire malades, face aux animations. Dans les réglages de leur téléphone ou de leur ordinateur, elles peuvent demander à **réduire les animations**, et CSS peut lire ce réglage.',
        },
        {
          type: 'exemple',
          content:
            'Avec `prefers-reduced-motion: reduce`, on supprime les transitions pour ces visiteurs :',
          code: `@media (prefers-reduced-motion: reduce) {
  * {
    transition: none;
  }
}`,
          codeLanguage: 'css',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour respecter le réglage « réduire les animations » : `@media (prefers-reduced-motion: ___) { … }`',
          explanation: 'Relis l’exemple de la dernière étape.',
          options: [
            { label: '`reduce`', correct: true },
            { label: '`none`' },
            { label: '`true`' },
            { label: '`off`' },
          ],
        },
        {
          question:
            'Le formulaire de Grâce signale une erreur seulement par une bordure rouge. Quel est le problème ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            {
              label:
                'L’information passe seulement par la couleur : il faut aussi un message écrit',
              correct: true,
            },
            { label: 'La bordure est trop fine' },
            { label: 'Le rouge est interdit' },
          ],
        },
        {
          question: 'Quelle règle montre un contour quand on arrive sur un bouton au clavier ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`button:focus-visible { outline: 3px solid #ffbf47; }`', correct: true },
            { label: '`button:hover { outline: 3px solid #ffbf47; }`' },
            { label: '`button:focus-visible { outline: none; }`' },
          ],
        },
        {
          question: 'Quel rapport de contraste faut-il au minimum pour un texte courant ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '4,5 pour 1', correct: true },
            { label: '2 pour 1' },
            { label: '1 pour 1' },
          ],
        },
        {
          question: 'À quoi sert `outline-offset` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'À écarter le contour de l’élément', correct: true },
            { label: 'À cacher le contour' },
            { label: 'À changer la couleur du contour' },
          ],
        },
      ],
    },

    // 14
    {
      slug: 'le-mode-sombre',
      kind: 'lecon',
      title: 'Le mode sombre',
      steps: [
        {
          type: 'explication',
          content:
            'Beaucoup de téléphones proposent un **mode sombre** : un fond foncé et un texte clair. Beaucoup de personnes le trouvent plus reposant le soir. CSS peut lire ce choix du visiteur.',
        },
        {
          type: 'exemple',
          content: 'Les couleurs de la page, rangées dans des variables :',
          code: `:root {
  --fond: #ffffff;
  --texte: #222222;
}

body {
  background-color: var(--fond);
  color: var(--texte);
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content: 'Si le visiteur a choisi le mode sombre, on change seulement les variables :',
          code: `@media (prefers-color-scheme: dark) {
  :root {
    --fond: #121212;
    --texte: #eeeeee;
  }
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'C’est là que les variables montrent leur force : toute la page change de couleurs en quelques lignes. Sans elles, il faudrait réécrire chaque règle qui utilise une couleur.',
        },
        {
          type: 'explication',
          content:
            'En mode sombre, on évite souvent le noir pur avec le blanc pur, dont le contraste très fort fatigue certains lecteurs. Vérifie le contraste des deux thèmes, et pense aux images et aux logos, qui peuvent mal ressortir sur un fond foncé.',
        },
      ],
      quiz: [
        {
          question: 'Complète pour le mode sombre : `@media (prefers-color-scheme: ___) { … }`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`dark`', correct: true },
            { label: '`black`' },
            { label: '`night`' },
            { label: '`sombre`' },
          ],
        },
        {
          question:
            'Avec des variables, que met-on dans le `@media (prefers-color-scheme: dark)` ?',
          explanation: 'Relis la troisième et la quatrième étape.',
          options: [
            { label: '`:root { --fond: #121212; --texte: #eeeeee; }`', correct: true },
            { label: '`body { --fond: dark; }`' },
            { label: '`:root { dark: true; }`' },
          ],
        },
        {
          question:
            'Le mode sombre de Jonathan ne change rien : `@media (prefers-color-scheme: dark) { --fond: #121212; }`. Pourquoi ?',
          explanation: 'Relis l’exemple de la troisième étape, et la leçon « Les media queries ».',
          options: [
            {
              label: 'La variable doit être dans une règle, avec un sélecteur comme `:root`',
              correct: true,
            },
            { label: 'Il faut écrire `light`' },
            { label: 'La couleur `#121212` est invalide' },
          ],
        },
        {
          question: 'Pourquoi ranger les couleurs dans des variables pour le mode sombre ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'On change seulement les variables, pas chaque règle', correct: true },
            { label: 'C’est obligatoire' },
            { label: 'La page charge plus vite' },
          ],
        },
        {
          question: 'Que conseille-t-on pour le mode sombre ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label: 'Éviter le noir pur avec le blanc pur, et vérifier le contraste',
              correct: true,
            },
            { label: 'Écrire le texte en noir' },
            { label: 'Cacher les images' },
          ],
        },
      ],
    },

    // 15
    {
      slug: 'un-css-organise-et-leger',
      kind: 'lecon',
      title: 'Un CSS organisé et léger',
      steps: [
        {
          type: 'explication',
          content:
            'Une feuille de style grandit vite. Organise-la pour t’y retrouver dans six mois, ou pour qu’un camarade puisse t’aider.',
        },
        {
          type: 'exemple',
          content:
            'Un ordre courant, du plus général au plus précis, annoncé par des commentaires :',
          code: `/* 1. Variables */
/* 2. Styles de base : body, titres, liens */
/* 3. Mise en page : en-tête, menu, grille */
/* 4. Composants : cartes, boutons */
/* 5. Media queries */`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Évite les répétitions : groupe les sélecteurs qui partagent les mêmes déclarations (`h1, h2`), et utilise des variables pour les valeurs qui reviennent (couleurs, espaces).',
        },
        {
          type: 'explication',
          content:
            'Préfère des **classes** aux noms clairs (`.carte`, `.bouton-principal`) et des sélecteurs courts. Évite `!important` et les identifiants pour le style : ils rendent les règles difficiles à remplacer.',
        },
        {
          type: 'explication',
          content:
            'Pense au **poids** : chaque ligne se télécharge. Supprime les règles qui ne servent plus. Avant la mise en ligne, on peut **minifier** le fichier (retirer les espaces et les commentaires) avec un outil : il devient plus léger, et tu gardes la version lisible pour travailler.',
        },
        {
          type: 'explication',
          content:
            'Vérifie ton CSS avec le **validateur CSS du W3C** (`jigsaw.w3.org/css-validator`) : il signale les propriétés inconnues et les valeurs fausses, que le navigateur ignore sans rien dire.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour éviter de répéter la même règle : `h1___h2 { color: var(--couleur-principale); }`',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '`,`', correct: true }, { label: '`;`' }, { label: '`.`' }],
        },
        {
          question:
            'Pourquoi cette règle rend-elle la feuille difficile à corriger ? `#titre { color: navy !important; }`',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label: 'L’identifiant et `!important` rendent la règle très difficile à remplacer',
              correct: true,
            },
            { label: 'Il manque une variable' },
            { label: 'Il manque un commentaire' },
          ],
        },
        {
          question: 'Quel nom de classe est le plus clair ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`.bouton-principal`', correct: true },
            { label: '`.b1`' },
            { label: '`.truc`' },
          ],
        },
        {
          question: 'Que fait la minification d’un fichier CSS ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            {
              label: 'Elle retire les espaces et les commentaires pour l’alléger',
              correct: true,
            },
            { label: 'Elle traduit le CSS' },
            { label: 'Elle ajoute des commentaires' },
          ],
        },
        {
          question: 'Quel outil signale les propriétés inconnues de ton CSS ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Le validateur CSS du W3C', correct: true },
            { label: 'Le lecteur d’écran' },
            { label: 'Le titre de l’onglet' },
          ],
        },
      ],
    },

    // 16
    {
      slug: 'recapitulatif',
      kind: 'lecon',
      title: 'Récapitulatif : du téléphone à l’ordinateur',
      steps: [
        {
          type: 'explication',
          content:
            'Récapitulons avec la page de l’école « Les Étoiles » : variables, en-tête collant, grille, media query et focus visible.',
        },
        {
          type: 'exemple',
          content: 'Une variable de couleur, et un en-tête qui reste collé en haut :',
          code: `:root {
  --couleur-principale: #1e6091;
}

header {
  position: sticky;
  top: 0;
  background-color: var(--couleur-principale);
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content: 'Sur téléphone, une seule colonne :',
          code: `main {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content: 'À partir de 768 pixels de large, deux colonnes :',
          code: `@media (min-width: 768px) {
  main {
    grid-template-columns: repeat(2, 1fr);
  }
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content:
            'Des images qui ne débordent pas, et un focus bien visible. Après ce QCM, l’exercice te demandera d’adapter la page de l’école.',
          code: `img {
  max-width: 100%;
  height: auto;
}

a:focus {
  outline: 3px solid #ffbf47;
}`,
          codeLanguage: 'css',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour appliquer des règles à partir de 768 pixels de large : `@media (___: 768px) { … }`',
          explanation: 'Revois la leçon « Les media queries ».',
          options: [
            { label: '`min-width`', correct: true },
            { label: '`max-width`' },
            { label: '`width`' },
          ],
        },
        {
          question: 'Quelle déclaration crée deux colonnes égales ?',
          explanation: 'Revois la leçon « Grid : des colonnes souples ».',
          options: [
            { label: '`grid-template-columns: repeat(2, 1fr);`', correct: true },
            { label: '`grid-template-columns: 2fr;`' },
            { label: '`grid-columns: 2;`' },
          ],
        },
        {
          question: 'Pourquoi l’en-tête ne reste-t-il pas collé ? `header { position: sticky; }`',
          explanation: 'Revois la leçon « Le positionnement ».',
          options: [
            { label: 'Il manque `top: 0`', correct: true },
            { label: 'Il faut `display: grid`' },
            { label: 'Il faut une variable' },
          ],
        },
        {
          question:
            'Complète pour utiliser la variable : `header { background-color: ___(--couleur-principale); }`',
          explanation: 'Revois la leçon « Les variables CSS ».',
          options: [{ label: '`var`', correct: true }, { label: '`use`' }, { label: '`$`' }],
        },
        {
          question: 'Que fait `img { max-width: 100%; }` ?',
          explanation: 'Revois la leçon « Des images adaptées ».',
          options: [
            { label: 'L’image ne déborde jamais de son conteneur', correct: true },
            { label: 'L’image est toujours agrandie' },
            { label: 'L’image est cachée sur téléphone' },
          ],
        },
        {
          question: 'Quelle media query lit le réglage « réduire les animations » ?',
          explanation: 'Revois la leçon « Accessibilité visuelle ».',
          options: [
            { label: '`prefers-reduced-motion`', correct: true },
            { label: '`prefers-color-scheme`' },
            { label: '`min-width`' },
          ],
        },
      ],
    },
  ],

  exercise: {
    title: 'La page de l’école, du téléphone à l’ordinateur',
    instructions: `Adapte la page de l’école « Les Étoiles », du téléphone à l’ordinateur, avec ces valeurs.
Pour le téléphone (hors de tout \`@media\`) :
- dans \`:root\`, la variable \`--couleur-principale\` vaut \`#1e6091\` ;
- l’en-tête (\`header\`) : le fond \`var(--couleur-principale)\`, et il reste collé en haut (\`position: sticky\` et \`top: 0\`) ;
- le contenu principal (\`main\`) : une grille d’une seule colonne (\`1fr\`) ;
- au focus, les liens (\`a:focus\`) ont le contour \`3px solid #ffbf47\`.

À partir de \`768px\` de large, dans \`@media (min-width: 768px)\` :
- \`main\` passe à deux colonnes, \`repeat(2, 1fr)\`, avec un espace (\`gap\`) de \`32px\` ;
- le menu (\`nav\`) passe en flexbox (\`display: flex\`), avec un espace (\`gap\`) de \`16px\` entre les liens.`,
    language: 'css',
    previewHtml: `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Complexe scolaire Les Étoiles</title>
  </head>
  <body>
    <header>
      <h1>Complexe scolaire Les Étoiles</h1>
      <nav>
        <a href="index.html">Accueil</a>
        <a href="classes.html">Nos classes</a>
        <a href="contact.html">Contact</a>
      </nav>
    </header>
    <main>
      <section>
        <h2>Nos classes</h2>
        <p>De la 1re à la 6e primaire, à Bandalungwa.</p>
      </section>
      <section>
        <h2>Nos activités</h2>
        <p>Football, chorale et théâtre, le mercredi après-midi.</p>
      </section>
      <figure>
        <img src="cour.jpg" alt="Des élèves jouent dans la cour">
        <figcaption>La cour de l’école, à la récréation.</figcaption>
      </figure>
    </main>
    <footer>
      <p>Avenue Kasa-Vubu, Bandalungwa. Tél. : +243 81 000 00 00</p>
    </footer>
  </body>
</html>
`,
    starterCode: `/* ===== Téléphone ===== */

/* 1. Les variables */
:root {

}

/* 2. L’en-tête */
header {

}

/* 3. Le contenu principal */
main {

}

/* 4. Les liens au focus */
a:focus {

}

/* ===== Grands écrans ===== */
@media (min-width: 768px) {
  /* 5. Le contenu principal */
  main {

  }

  /* 6. Le menu */
  nav {

  }
}
`,
    checks: [
      {
        label: 'La variable `--couleur-principale` vaut `#1e6091`',
        kind: 'css_property',
        selector: ':root',
        property: '--couleur-principale',
        values: ['#1e6091'],
        hint: 'Revois la leçon « Les variables CSS » : le nom commence par deux tirets.',
      },
      {
        label: 'Le fond de l’en-tête utilise la variable',
        kind: 'css_property',
        selector: 'header',
        property: 'background-color',
        values: ['var(--couleur-principale)'],
        hint: 'Revois la leçon « Les variables CSS » : on lit une variable avec `var()`.',
      },
      {
        label: 'L’en-tête reste collé quand on fait défiler',
        kind: 'css_property',
        selector: 'header',
        property: 'position',
        values: ['sticky'],
        hint: 'Revois la leçon « Le positionnement ».',
      },
      {
        label: 'Le contenu principal est une grille',
        kind: 'css_property',
        selector: 'main',
        property: 'display',
        values: ['grid'],
        hint: 'Revois la leçon « Grid : la grille ».',
      },
      {
        label: 'Sur téléphone, la grille a une seule colonne',
        kind: 'css_property',
        selector: 'main',
        property: 'grid-template-columns',
        values: ['1fr'],
        hint: 'Revois la leçon « Grid : des colonnes souples ». Cette règle va hors du `@media`.',
      },
      {
        label: 'Le lien qui a le focus a un contour `3px solid #ffbf47`',
        kind: 'css_property',
        selector: 'a:focus',
        property: 'outline',
        values: [
          '3px solid #ffbf47',
          '3px #ffbf47 solid',
          'solid 3px #ffbf47',
          'solid #ffbf47 3px',
          '#ffbf47 3px solid',
          '#ffbf47 solid 3px',
        ],
        hint: 'Revois la leçon « Accessibilité visuelle ».',
      },
      {
        label: 'À partir de `768px`, la grille a deux colonnes égales',
        kind: 'css_property',
        media: '(min-width: 768px)',
        selector: 'main',
        property: 'grid-template-columns',
        values: ['repeat(2, 1fr)', '1fr 1fr'],
        hint: 'Revois la leçon « Les media queries » : la règle se place dans le `@media`.',
      },
      {
        label: 'À partir de `768px`, les cases de la grille sont espacées de `32px`',
        kind: 'css_property',
        media: '(min-width: 768px)',
        selector: 'main',
        property: 'gap',
        values: ['32px'],
        hint: 'Revois la leçon « Grid : des colonnes souples ». Cette règle va dans le `@media`.',
      },
      {
        label: 'À partir de `768px`, le menu est en flexbox',
        kind: 'css_property',
        media: '(min-width: 768px)',
        selector: 'nav',
        property: 'display',
        values: ['flex'],
        hint: 'Revois la leçon « Les media queries » et le niveau intermédiaire sur flexbox.',
      },
      {
        label: 'À partir de `768px`, les liens du menu sont espacés de `16px`',
        kind: 'css_property',
        media: '(min-width: 768px)',
        selector: 'nav',
        property: 'gap',
        values: ['16px'],
        hint: 'Revois la leçon « Flexbox : espacer et passer à la ligne » du niveau intermédiaire.',
      },
    ],
    solution: `/* ===== Téléphone ===== */

/* 1. Les variables */
:root {
  --couleur-principale: #1e6091;
}

/* 2. L’en-tête */
header {
  background-color: var(--couleur-principale);
  position: sticky;
  top: 0;
}

/* 3. Le contenu principal */
main {
  display: grid;
  grid-template-columns: 1fr;
}

/* 4. Les liens au focus */
a:focus {
  outline: 3px solid #ffbf47;
}

/* ===== Grands écrans ===== */
@media (min-width: 768px) {
  /* 5. Le contenu principal */
  main {
    grid-template-columns: repeat(2, 1fr);
    gap: 32px;
  }

  /* 6. Le menu */
  nav {
    display: flex;
    gap: 16px;
  }
}
`,
  },
})
