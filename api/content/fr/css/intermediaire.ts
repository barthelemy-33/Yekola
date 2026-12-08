import { defineLevel } from '#services/content/define'

/**
 * Cours CSS, niveau intermédiaire : boîtes et mise en page.
 * Fil rouge des exemples : le FC Matonge, un club de football de quartier.
 */
export default defineLevel({
  title: 'Boîtes et mise en page',
  lessons: [
    // 1
    {
      slug: 'rappel-du-niveau-debutant',
      kind: 'rappel',
      title: 'Rappel du niveau débutant',
      steps: [
        {
          type: 'explication',
          content:
            'Révisons l’essentiel. Une règle CSS associe un **sélecteur** à des **déclarations**. On vise une balise (`p`), une classe (`.joueur`) ou un identifiant (`#promo`).',
        },
        {
          type: 'exemple',
          content: 'Le texte de toute la page, hérité par les éléments qu’elle contient :',
          code: `body {
  font-family: Arial, sans-serif;
  color: #333333;
  line-height: 1.5;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content: 'Une bordure et des coins arrondis sur les fiches des joueurs :',
          code: `.joueur {
  border: 2px solid #1e6091;
  border-radius: 8px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content: 'Un repère visible quand un lien a le focus :',
          code: `a:focus {
  background-color: #ffe4a8;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Dans ce niveau, tu vas gérer les **espaces** autour des éléments, les **placer** côte à côte avec flexbox, et comprendre quelle règle gagne quand plusieurs se contredisent.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour viser les éléments de classe `joueur` : `___joueur { border: 1px solid navy; }`',
          explanation: 'Revois la leçon « Classes et identifiants en CSS » du niveau débutant.',
          options: [{ label: '`.`', correct: true }, { label: '`#`' }, { label: '`@`' }],
        },
        {
          question: 'Pourquoi aucune bordure n’apparaît-elle ? `.joueur { border: 2px #1e6091; }`',
          explanation: 'Revois la leçon « Les bordures » du niveau débutant.',
          options: [
            { label: 'Il manque le style du trait, comme `solid`', correct: true },
            { label: 'Il manque l’unité `px`' },
            { label: 'Il faut ajouter `border-radius`' },
          ],
        },
        {
          question: 'Quelle règle donne un repère visible au lien qui a le focus ?',
          explanation: 'Revois la leçon « Les états des liens » du niveau débutant.',
          options: [
            { label: '`a:focus { background-color: #ffe4a8; }`', correct: true },
            { label: '`a.focus { background-color: #ffe4a8; }`' },
            { label: '`a focus { background-color: #ffe4a8; }`' },
          ],
        },
        {
          question:
            'De quelle couleur seront les paragraphes ? `p { color: navy; } p { color: green; }`',
          explanation: 'Revois la leçon « Héritage et cascade » du niveau débutant.',
          options: [
            { label: 'Vert (`green`)', correct: true },
            { label: 'Bleu marine (`navy`)' },
            { label: 'Un mélange des deux' },
          ],
        },
        {
          question: 'Quelle unité respecte la taille de texte choisie par le visiteur ?',
          explanation: 'Revois la leçon « La taille du texte » du niveau débutant.',
          options: [{ label: '`rem`', correct: true }, { label: '`px`' }, { label: '`cm`' }],
        },
      ],
    },

    // 2
    {
      slug: 'le-modele-de-boite',
      kind: 'lecon',
      title: 'Le modèle de boîte',
      steps: [
        {
          type: 'explication',
          content:
            'Pour CSS, chaque élément de la page est une **boîte** rectangulaire, même un titre ou un lien. Comprendre cette boîte, c’est comprendre la mise en page.',
        },
        {
          type: 'explication',
          content:
            'La boîte a quatre couches, de l’intérieur vers l’extérieur : le **contenu** (le texte, l’image), le **padding** (l’espace intérieur, entre le contenu et la bordure), la **bordure** (`border`) et la **marge** (`margin`, l’espace extérieur, qui éloigne la boîte des autres).',
        },
        {
          type: 'exemple',
          content:
            'Une fiche de joueur : 16 pixels d’espace intérieur, une bordure, et 24 pixels d’espace autour.',
          code: `.carte {
  padding: 16px;
  border: 2px solid #1e6091;
  margin: 24px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Le fond (`background-color`) remplit le contenu **et** le padding, jusqu’à la bordure. La marge, elle, est un espace **invisible** : le fond de la boîte ne s’y étend pas, et on y voit ce qui se trouve derrière.',
        },
        {
          type: 'explication',
          content:
            'Pour voir les boîtes d’une page, les **outils de développement** du navigateur (sur ordinateur : clic droit, puis « Inspecter ») montrent le contenu, le padding, la bordure et la marge de chaque élément, en couleurs.',
        },
      ],
      quiz: [
        {
          question:
            'Dans quel ordre sont les couches de la boîte, de l’intérieur vers l’extérieur ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: 'Contenu, padding, bordure, marge', correct: true },
            { label: 'Contenu, marge, bordure, padding' },
            { label: 'Marge, contenu, padding, bordure' },
          ],
        },
        {
          question:
            'Complète pour mettre de l’espace entre le texte et la bordure de la carte : `.carte { ___: 16px; border: 2px solid navy; }`',
          explanation:
            'La deuxième étape dit quelle couche se trouve entre le contenu et la bordure.',
          options: [
            { label: '`padding`', correct: true },
            { label: '`margin`' },
            { label: '`border`' },
            { label: '`space`' },
          ],
        },
        {
          question:
            'Avec `.carte { background-color: #ffe4a8; padding: 16px; margin: 24px; }`, sur quelles couches s’étend le fond jaune ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Sur le contenu et le padding', correct: true },
            { label: 'Sur le contenu, le padding et la marge' },
            { label: 'Seulement derrière le texte' },
          ],
        },
        {
          question:
            'Grâce veut éloigner deux fiches l’une de l’autre, mais elle écrit `.carte { padding: 40px; }`. Que se passe-t-il ?',
          explanation: 'Relis la deuxième étape : quelle couche éloigne la boîte des autres ?',
          options: [
            {
              label: 'L’espace s’ajoute à l’intérieur des fiches, pas entre elles',
              correct: true,
            },
            { label: 'Les fiches s’éloignent l’une de l’autre' },
            { label: 'Rien ne change' },
          ],
        },
        {
          question:
            'Sur ordinateur, quel outil du navigateur montre le contenu, le padding, la bordure et la marge d’un élément ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label: 'Les outils de développement (clic droit, puis « Inspecter »)',
              correct: true,
            },
            { label: 'Le validateur du W3C' },
            { label: 'L’historique du navigateur' },
          ],
        },
      ],
    },

    // 3
    {
      slug: 'l-espace-interieur',
      kind: 'lecon',
      title: 'L’espace intérieur : padding',
      steps: [
        {
          type: 'explication',
          content:
            '`padding` ajoute de l’espace **à l’intérieur** de la boîte, entre le contenu et la bordure. Sans padding, le texte colle à la bordure.',
        },
        {
          type: 'exemple',
          content: 'Une seule valeur : 12 pixels sur les quatre côtés.',
          code: `.bouton {
  padding: 12px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content:
            'Deux valeurs : la première pour le **haut et le bas**, la seconde pour la **gauche et la droite**.',
          code: `.bouton {
  padding: 12px 24px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Avec quatre valeurs, l’ordre suit les aiguilles d’une montre en partant du haut : `padding: haut droite bas gauche`. Par exemple, `padding: 4px 8px 12px 16px`.',
        },
        {
          type: 'explication',
          content:
            'On peut aussi régler un seul côté : `padding-top`, `padding-right`, `padding-bottom` ou `padding-left`. Le padding ne peut pas être négatif.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour 8 pixels en haut et en bas, et 16 à gauche et à droite : `padding: ___;`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`8px 16px`', correct: true },
            { label: '`16px 8px`' },
            { label: '`8px, 16px`' },
            { label: '`8 16`' },
          ],
        },
        {
          question: 'Avec `padding: 4px 8px 12px 16px;`, quel est l’espace à gauche ?',
          explanation: 'Relis la quatrième étape : dans quel sens tourne-t-on ?',
          options: [
            { label: '`16px`', correct: true },
            { label: '`4px`' },
            { label: '`8px`' },
            { label: '`12px`' },
          ],
        },
        {
          question:
            'Quelle règle ajoute de l’espace seulement en bas du titre, à l’intérieur de sa bordure ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`h2 { padding-bottom: 8px; }`', correct: true },
            { label: '`h2 { padding-down: 8px; }`' },
            { label: '`h2 { margin-bottom: 8px; }`' },
          ],
        },
        {
          question: 'Pourquoi cette déclaration est-elle ignorée ? `.carte { padding: -10px; }`',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Le padding ne peut pas être négatif', correct: true },
            { label: 'Il faut des guillemets' },
            { label: 'Il manque une deuxième valeur' },
          ],
        },
        {
          question: 'Sans padding, où se place le texte d’une carte qui a une bordure ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Collé à la bordure', correct: true },
            { label: 'Au centre de la carte' },
            { label: 'En dehors de la carte' },
          ],
        },
      ],
    },

    // 4
    {
      slug: 'l-espace-exterieur',
      kind: 'lecon',
      title: 'L’espace extérieur : margin',
      steps: [
        {
          type: 'explication',
          content:
            '`margin` ajoute de l’espace **à l’extérieur** de la bordure : il éloigne la boîte de ses voisines. Elle s’écrit comme `padding` : 1, 2 ou 4 valeurs, ou un seul côté (`margin-top`…).',
        },
        {
          type: 'exemple',
          content: '24 pixels sous chaque fiche, pour les séparer :',
          code: `.carte {
  margin-bottom: 24px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Les titres, les paragraphes et les listes ont déjà des marges en haut et en bas, données par le navigateur. Et `body` a une petite marge (8 pixels dans la plupart des navigateurs) : c’est pour cela que le texte ne touche pas le bord de l’écran.',
        },
        {
          type: 'exemple',
          content:
            'Avec `auto` à gauche et à droite, un bloc de largeur limitée se **centre** dans la page (tu verras `max-width` dans la prochaine leçon) :',
          code: `.page {
  max-width: 600px;
  margin: 0 auto;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Attention à la **fusion des marges** : quand deux blocs se suivent de haut en bas, la marge du bas de l’un et celle du haut de l’autre, en général, ne s’additionnent pas : seule la plus grande compte. Ce n’est pas le cas dans un conteneur flex, que tu verras plus loin.',
        },
        {
          type: 'explication',
          content:
            'Contrairement au padding, une marge peut être **négative** : elle rapproche alors les éléments, jusqu’à les superposer. À utiliser rarement.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour centrer la page, qui mesure au plus 600 pixels : `.page { max-width: 600px; margin: 0 ___; }`',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`auto`', correct: true },
            { label: '`center`' },
            { label: '`50%`' },
            { label: '`middle`' },
          ],
        },
        {
          question:
            'Un titre a `margin-bottom: 30px`, et le paragraphe qui le suit `margin-top: 20px`. Quel espace les sépare ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: '30 pixels', correct: true },
            { label: '50 pixels' },
            { label: '20 pixels' },
          ],
        },
        {
          question: 'Quelle règle éloigne chaque fiche de la suivante, sans agrandir la fiche ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`.carte { margin-bottom: 24px; }`', correct: true },
            { label: '`.carte { padding-bottom: 24px; }`' },
            { label: '`.carte { border-bottom: 24px; }`' },
          ],
        },
        {
          question: 'Pourquoi le texte d’une page sans CSS ne touche-t-il pas le bord de l’écran ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Le navigateur donne une marge à `body`', correct: true },
            { label: 'Le texte est centré par défaut' },
            { label: 'Chaque mot a son propre padding' },
          ],
        },
        {
          question: 'Une marge peut-elle être négative ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Oui, elle rapproche alors les éléments', correct: true },
            { label: 'Non, jamais' },
            { label: 'Seulement en `%`' },
          ],
        },
      ],
    },

    // 5
    {
      slug: 'largeur-et-hauteur',
      kind: 'lecon',
      title: 'Largeur et hauteur',
      steps: [
        {
          type: 'explication',
          content:
            '`width` règle la **largeur** d’une boîte, `height` sa **hauteur**. Par défaut, un bloc (titre, paragraphe, `<div>`) prend toute la largeur disponible, et sa hauteur s’adapte à son contenu.',
        },
        {
          type: 'exemple',
          content: 'Une fiche de 300 pixels de large :',
          code: `.carte {
  width: 300px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Problème : sur un téléphone de 360 pixels de large, un bloc de 500 pixels déborde, et il faut faire défiler la page sur le côté. Préfère `max-width`, une largeur **maximale** : le bloc ne la dépasse pas, mais il peut rétrécir en dessous.',
        },
        {
          type: 'exemple',
          content:
            'La règle la plus utile pour le téléphone : une image ne dépasse jamais la largeur de son conteneur.',
          code: `img {
  max-width: 100%;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Évite de fixer `height` sur un bloc qui contient du texte : si le texte est plus long que prévu, ou affiché plus grand par le visiteur, il **déborde** de la boîte. Laisse la hauteur s’adapter.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour que les images ne dépassent jamais leur conteneur : `img { ___: 100%; }`',
          explanation: 'Relis la troisième et la quatrième étape.',
          options: [
            { label: '`max-width`', correct: true },
            { label: '`width-max`' },
            { label: '`min-width`' },
            { label: '`height`' },
          ],
        },
        {
          question:
            'Sur le téléphone de Patient, il faut faire défiler la page sur le côté. Quelle règle peut en être la cause ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`.bandeau { width: 800px; }`', correct: true },
            { label: '`.bandeau { max-width: 800px; }`' },
            { label: '`.bandeau { padding: 8px; }`' },
          ],
        },
        {
          question:
            'Quelle règle donne une fiche de 400 pixels au plus, qui rétrécit sur un petit écran ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`.carte { max-width: 400px; }`', correct: true },
            { label: '`.carte { width: 400px; }`' },
            { label: '`.carte { min-width: 400px; }`' },
          ],
        },
        {
          question: 'Pourquoi éviter une hauteur fixe sur un bloc de texte ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Si le texte est plus long, il déborde de la boîte', correct: true },
            { label: 'Le texte devient invisible' },
            { label: 'La page se charge plus lentement' },
          ],
        },
        {
          question: 'Par défaut, quelle largeur prend un paragraphe ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Toute la largeur disponible', correct: true },
            { label: 'La largeur de son texte' },
            { label: '300 pixels' },
          ],
        },
      ],
    },

    // 6
    {
      slug: 'des-tailles-previsibles',
      kind: 'lecon',
      title: 'Des tailles prévisibles',
      steps: [
        {
          type: 'explication',
          content:
            'Par défaut, `width` ne compte que le **contenu** : le padding et la bordure s’ajoutent **en plus**. Une boîte avec `width: 300px`, `padding: 20px` et une bordure de 2 pixels mesure donc 344 pixels de large !',
        },
        {
          type: 'exemple',
          content:
            'Avec `box-sizing: border-box`, la largeur **inclut** le padding et la bordure : la carte mesure bien 300 pixels.',
          code: `.carte {
  box-sizing: border-box;
  width: 300px;
  padding: 20px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'C’est beaucoup plus simple à calculer, surtout avec des largeurs en `%` : un champ avec `width: 100%` et du padding ne déborde plus.',
        },
        {
          type: 'exemple',
          content:
            'Beaucoup de développeurs l’appliquent à tous les éléments, au début de leur feuille de style. `*` est le **sélecteur universel** : il vise tous les éléments.',
          code: `* {
  box-sizing: border-box;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'La valeur par défaut s’appelle `content-box`. Et `box-sizing` ne s’hérite pas : l’écrire sur `body` ne change pas les éléments qu’il contient. C’est pour cela qu’on utilise `*`.',
        },
      ],
      quiz: [
        {
          question:
            'Avec `width: 200px; padding: 10px; border: 1px solid black;`, sans `box-sizing`, quelle est la largeur totale ?',
          explanation: 'Relis la première étape : qu’est-ce qui s’ajoute à la largeur ?',
          options: [
            { label: '222 pixels', correct: true },
            { label: '200 pixels' },
            { label: '211 pixels' },
          ],
        },
        {
          question:
            'Complète pour que la largeur inclue le padding et la bordure : `.carte { box-sizing: ___; }`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`border-box`', correct: true },
            { label: '`content-box`' },
            { label: '`padding-box`' },
            { label: '`full-box`' },
          ],
        },
        {
          question: 'Quelle règle applique ce calcul à tous les éléments de la page ?',
          explanation: 'Relis la quatrième et la dernière étape.',
          options: [
            { label: '`* { box-sizing: border-box; }`', correct: true },
            { label: '`body { box-sizing: border-box; }`' },
            { label: '`all { box-sizing: border-box; }`' },
          ],
        },
        {
          question:
            'Avec `box-sizing: border-box; width: 300px; padding: 20px;`, quelle est la largeur totale ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '300 pixels', correct: true },
            { label: '340 pixels' },
            { label: '260 pixels' },
          ],
        },
        {
          question: 'Que vise le sélecteur `*` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Tous les éléments', correct: true },
            { label: 'Les éléments importants' },
            { label: 'Aucun élément' },
          ],
        },
      ],
    },

    // 7
    {
      slug: 'le-type-d-affichage',
      kind: 'lecon',
      title: 'Le type d’affichage',
      steps: [
        {
          type: 'explication',
          content:
            'La propriété `display` dit comment une boîte se place. Les deux types de base, **bloc** et **en ligne**, sont ceux que tu as vus dans le cours HTML avec `<div>` et `<span>`.',
        },
        {
          type: 'explication',
          content:
            '`display: block` : la boîte commence sur une nouvelle ligne et prend toute la largeur. C’est le cas des titres, des paragraphes, des listes et des `<div>`.',
        },
        {
          type: 'explication',
          content:
            '`display: inline` : la boîte reste dans la ligne de texte, comme `<a>`, `<strong>` ou `<span>`. Attention : `width` et `height` n’ont pas d’effet sur elle, et ses marges du haut et du bas n’écartent pas les lignes.',
        },
        {
          type: 'exemple',
          content:
            '`inline-block` : la boîte reste dans la ligne, mais accepte une largeur, une hauteur et des espaces verticaux. Pratique pour des liens faciles à toucher :',
          code: `.menu-lien {
  display: inline-block;
  padding: 12px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            '`display: none` **cache** complètement l’élément : il ne prend plus de place, et les lecteurs d’écran l’ignorent aussi. Il reste pourtant dans le HTML téléchargé.',
        },
      ],
      quiz: [
        {
          question: 'Complète pour cacher complètement la bannière : `.banniere { display: ___; }`',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`none`', correct: true },
            { label: '`hidden`' },
            { label: '`block`' },
            { label: '`off`' },
          ],
        },
        {
          question: 'Pourquoi la largeur du lien ne change-t-elle pas ? `a { width: 200px; }`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Un lien est en ligne : `width` n’a pas d’effet sur lui', correct: true },
            { label: 'Il manque des guillemets' },
            { label: 'La propriété `width` n’existe pas' },
          ],
        },
        {
          question:
            'Quelle règle garde les liens dans la ligne, mais accepte un padding vertical qui les agrandit ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`.menu-lien { display: inline-block; padding: 12px; }`', correct: true },
            { label: '`.menu-lien { display: none; padding: 12px; }`' },
            { label: '`.menu-lien { display: inline; height: 48px; }`' },
          ],
        },
        {
          question: 'Lequel de ces éléments est un bloc par défaut ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`<p>`', correct: true },
            { label: '`<a>`' },
            { label: '`<strong>`' },
            { label: '`<span>`' },
          ],
        },
        {
          question: 'Un élément en `display: none` prend-il de la place sur la page ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Non, il ne prend plus de place', correct: true },
            { label: 'Oui, un espace vide reste' },
            { label: 'Oui, mais il est transparent' },
          ],
        },
      ],
    },

    // 8
    {
      slug: 'selecteurs-combines',
      kind: 'lecon',
      title: 'Sélecteurs combinés',
      steps: [
        {
          type: 'explication',
          content:
            'On peut viser des éléments **selon leur place** dans la page, en combinant des sélecteurs.',
        },
        {
          type: 'exemple',
          content:
            'Avec un **espace**, `nav a` vise les liens qui se trouvent **dans** un `<nav>`, à n’importe quelle profondeur : c’est le sélecteur **descendant**. Les autres liens ne changent pas.',
          code: `nav a {
  color: white;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content:
            'Avec `>`, `.menu > li` vise seulement les `<li>` placés **directement** dans `.menu` : c’est le sélecteur **enfant**. Les `<li>` d’une sous-liste ne sont pas visés.',
          code: `.menu > li {
  margin-bottom: 8px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content:
            'Sans espace, `.carte.promo` vise les éléments qui ont **les deux** classes à la fois.',
          code: `.carte.promo {
  border-color: darkred;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Attention à l’espace : `.carte .promo` (avec un espace) vise un élément de classe `promo` placé **dans** une carte ; `.carte.promo` (sans espace) vise un élément qui a les deux classes. Un seul caractère change tout.',
        },
      ],
      quiz: [
        {
          question:
            'Que faut-il écrire à la place de `___` pour viser seulement les liens du `<nav>` : `nav___a { color: white; }` ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: 'Un espace', correct: true },
            { label: 'Une virgule `,`' },
            { label: 'Un point `.`' },
            { label: 'Un dièse `#`' },
          ],
        },
        {
          question: 'Que vise le sélecteur `.menu > li` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Les `<li>` placés directement dans `.menu`', correct: true },
            { label: 'Tous les `<li>` de la page' },
            { label: 'Les `<li>` qui ont la classe `menu`' },
          ],
        },
        {
          question:
            'Kevin veut viser les éléments qui ont à la fois les classes `carte` et `promo`. Il écrit `.carte .promo { … }`. Qu’est-ce qui ne va pas ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label: 'Avec l’espace, il vise une `promo` placée dans une `carte`',
              correct: true,
            },
            { label: 'Il manque un dièse' },
            { label: 'Il faut une virgule entre les deux' },
          ],
        },
        {
          question: 'Quel sélecteur vise les paragraphes placés dans le `<footer>` ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`footer p`', correct: true },
            { label: '`footer, p`' },
            { label: '`footer.p`' },
            { label: '`p footer`' },
          ],
        },
        {
          question:
            '`nav a` vise-t-il un lien placé dans une liste, elle-même placée dans le `<nav>` ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: 'Oui, à n’importe quelle profondeur', correct: true },
            { label: 'Non, seulement les enfants directs du `<nav>`' },
            { label: 'Non, jamais' },
          ],
        },
      ],
    },

    // 9
    {
      slug: 'les-pseudo-classes',
      kind: 'lecon',
      title: 'Les pseudo-classes',
      steps: [
        {
          type: 'explication',
          content:
            'Tu connais déjà `:hover`, `:focus` et `:visited`. D’autres pseudo-classes visent un élément selon sa **position** parmi les éléments qui ont le même parent.',
        },
        {
          type: 'exemple',
          content:
            '`:first-child` vise un élément qui est le **premier enfant** de son parent, et `:last-child` le dernier :',
          code: `li:first-child {
  font-weight: bold;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content:
            '`:nth-child(even)` vise les éléments en position **paire** (2e, 4e…), et `odd` les positions impaires. Pratique pour des lignes de tableau alternées :',
          code: `tr:nth-child(even) {
  background-color: #f0f4ec;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Entre les parenthèses, on peut aussi mettre un numéro : `li:nth-child(3)` vise le 3e élément. Le comptage commence à **1**, et il compte tous les éléments qui ont le même parent, quelle que soit leur balise.',
        },
        {
          type: 'exemple',
          content:
            'Pour `:focus`, `outline` dessine un **contour** autour de l’élément, sans changer sa taille ni déplacer les autres. Garde-le bien visible :',
          code: `button:focus {
  outline: 3px solid #1e6091;
}`,
          codeLanguage: 'css',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour colorer une ligne sur deux du tableau : `tr:nth-child(___) { background-color: #f0f4ec; }`',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '`even`', correct: true }, { label: '`pair`' }, { label: '`half`' }],
        },
        {
          question:
            'Dans `<ul><li>A</li><li>B</li><li>C</li></ul>`, quel élément vise `li:nth-child(2)` ?',
          explanation: 'Relis la quatrième étape : à quel numéro commence le comptage ?',
          options: [{ label: 'B', correct: true }, { label: 'A' }, { label: 'C' }],
        },
        {
          question: 'Quelle règle met en gras seulement le premier élément de chaque liste ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`li:first-child { font-weight: bold; }`', correct: true },
            { label: '`li:first { font-weight: bold; }`' },
            { label: '`li:nth-child(0) { font-weight: bold; }`' },
          ],
        },
        {
          question: 'Christelle écrit `button:focus { outline: none; }`. Quel est le problème ?',
          explanation:
            'Relis la dernière étape, et la leçon « Les états des liens » du niveau débutant.',
          options: [
            {
              label: 'Les personnes au clavier ne voient plus où elles sont',
              correct: true,
            },
            { label: 'Le bouton disparaît' },
            { label: 'Aucun problème' },
          ],
        },
        {
          question: 'Que vise le mot `odd` dans `:nth-child(odd)` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Les positions impaires', correct: true },
            { label: 'Les positions paires' },
            { label: 'Le dernier élément' },
          ],
        },
      ],
    },

    // 10
    {
      slug: 'mettre-en-forme-un-tableau',
      kind: 'lecon',
      title: 'Mettre en forme un tableau',
      steps: [
        {
          type: 'explication',
          content:
            'Par défaut, un tableau HTML n’a pas de bordures, et ses cases sont un peu écartées les unes des autres.',
        },
        {
          type: 'exemple',
          content: 'Des bordures fines autour des cases, et de l’espace dans chaque case :',
          code: `table {
  border-collapse: collapse;
}

th,
td {
  border: 1px solid #cccccc;
  padding: 8px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            '`border-collapse: collapse` **fusionne** les bordures voisines. Sans lui, chaque case garde sa propre bordure, et on voit des doubles traits séparés par un petit espace.',
        },
        {
          type: 'exemple',
          content: 'Une ligne d’en-tête bien visible :',
          code: `th {
  background-color: #1e6091;
  color: #ffffff;
  text-align: left;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Sur un téléphone, un tableau large déborde. Pour un tableau de beaucoup de colonnes, entoure-le d’un `<div>` qui a `overflow-x: auto` : le tableau défile alors sur le côté, sans déborder de la page.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour fusionner les bordures des cases : `table { border-collapse: ___; }`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`collapse`', correct: true },
            { label: '`merge`' },
            { label: '`none`' },
            { label: '`separate`' },
          ],
        },
        {
          question: 'Quelle règle met de l’espace à l’intérieur de chaque case de données ?',
          explanation:
            'Relis l’exemple de la deuxième étape, et la leçon « L’espace intérieur : padding ».',
          options: [
            { label: '`td { padding: 8px; }`', correct: true },
            { label: '`td { margin: 8px; }`' },
            { label: '`table { text-align: 8px; }`' },
          ],
        },
        {
          question:
            'Pourquoi voit-on des doubles traits entre les cases ? `td { border: 1px solid black; }`',
          explanation: 'Relis la troisième étape.',
          options: [
            {
              label: 'Les bordures ne sont pas fusionnées : il manque `border-collapse: collapse`',
              correct: true,
            },
            { label: 'Il manque du padding' },
            { label: 'La couleur est mal écrite' },
          ],
        },
        {
          question: 'Que fait `overflow-x: auto` sur le conteneur d’un tableau large ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label: 'Le tableau défile sur le côté, sans déborder de la page',
              correct: true,
            },
            { label: 'Le tableau rétrécit' },
            { label: 'Les colonnes en trop disparaissent' },
          ],
        },
        {
          question: 'Quelle règle aligne à gauche le texte des cases d’en-tête ?',
          explanation: 'Relis l’exemple de la quatrième étape.',
          options: [
            { label: '`th { text-align: left; }`', correct: true },
            { label: '`th { align: left; }`' },
            { label: '`th { text-decoration: left; }`' },
          ],
        },
      ],
    },

    // 11
    {
      slug: 'mettre-en-forme-un-formulaire',
      kind: 'lecon',
      title: 'Mettre en forme un formulaire',
      steps: [
        {
          type: 'explication',
          content:
            'Les champs d’un formulaire sont petits par défaut, surtout sur un téléphone. Quelques règles les rendent beaucoup plus faciles à utiliser.',
        },
        {
          type: 'exemple',
          content: 'Des champs sur toute la largeur, avec un texte bien lisible :',
          code: `input,
select {
  width: 100%;
  padding: 8px;
  font-size: 1rem;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Ajoute `box-sizing: border-box`, vu plus haut : sans lui, `width: 100%` plus le padding fait déborder les champs. Et pour placer chaque label au-dessus de son champ, donne-lui `display: block`.',
        },
        {
          type: 'exemple',
          content: 'Un bouton facile à toucher :',
          code: `button {
  padding: 12px 24px;
  font-size: 1rem;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Les règles d’accessibilité (WCAG) demandent des zones à toucher d’au moins 24 pixels de côté, et conseillent **44 pixels** à leur niveau le plus exigeant. Un bouton trop petit fait rater le geste, surtout en marchant ou dans un taxi-bus.',
        },
        {
          type: 'exemple',
          content: 'Un contour bien visible sur le champ ou le bouton qui a le focus :',
          code: `input:focus,
button:focus {
  outline: 3px solid #1e6091;
}`,
          codeLanguage: 'css',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour que les champs prennent toute la largeur du formulaire : `input { width: ___; }`',
          explanation: 'Relis l’exemple de la deuxième étape.',
          options: [
            { label: '`100%`', correct: true },
            { label: '`full`' },
            { label: '`100`' },
            { label: '`all`' },
          ],
        },
        {
          question:
            'Les champs de Jonathan dépassent à droite : `input { width: 100%; padding: 8px; }`. Que manque-t-il ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`box-sizing: border-box`', correct: true },
            { label: '`margin: 8px`' },
            { label: '`display: none`' },
          ],
        },
        {
          question: 'Quelle règle place chaque label au-dessus de son champ ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`label { display: block; }`', correct: true },
            { label: '`label { display: inline; }`' },
            { label: '`label { text-align: top; }`' },
          ],
        },
        {
          question:
            'Quelle taille les règles d’accessibilité conseillent-elles, au mieux, pour une zone à toucher ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: '44 pixels de côté', correct: true },
            { label: '10 pixels de côté' },
            { label: '200 pixels de côté' },
          ],
        },
        {
          question: 'Quelle règle montre clairement le champ qui a le focus ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`input:focus { outline: 3px solid #1e6091; }`', correct: true },
            { label: '`input:focus { outline: none; }`' },
            { label: '`input { outline: 0; }`' },
          ],
        },
      ],
    },

    // 12
    {
      slug: 'flexbox-aligner-en-ligne',
      kind: 'lecon',
      title: 'Flexbox : aligner en ligne',
      steps: [
        {
          type: 'explication',
          content:
            '**Flexbox** permet de placer des éléments les uns à côté des autres, ou les uns sous les autres, et de répartir l’espace entre eux. On l’active sur le **conteneur** (le parent), pas sur les éléments eux-mêmes.',
        },
        {
          type: 'exemple',
          content:
            'Avec `display: flex`, les enfants directs de `.cartes` se placent **côte à côte**, sur une ligne :',
          code: `.cartes {
  display: flex;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Le parent s’appelle le **conteneur flex**, et ses enfants directs les **éléments flex**. Seuls les enfants directs sont placés : les éléments plus profonds gardent leur affichage habituel.',
        },
        {
          type: 'exemple',
          content:
            '`flex-direction` choisit le sens : `row` (en ligne, par défaut) ou `column` (en colonne) :',
          code: `.cartes {
  display: flex;
  flex-direction: column;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Par défaut, des éléments flex placés sur une ligne prennent la **même hauteur** : celle du plus haut. C’est pratique pour aligner les fiches des joueurs, même si leurs textes n’ont pas la même longueur.',
        },
      ],
      quiz: [
        {
          question: 'Complète pour placer les fiches côte à côte : `.cartes { display: ___; }`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`flex`', correct: true },
            { label: '`inline`' },
            { label: '`row`' },
            { label: '`block`' },
          ],
        },
        {
          question:
            'Awa écrit `.carte { display: flex; }` sur chaque fiche, mais les fiches restent les unes sous les autres. Pourquoi ?',
          explanation: 'Relis la première étape.',
          options: [
            {
              label: '`display: flex` doit aller sur le conteneur des fiches, pas sur les fiches',
              correct: true,
            },
            { label: 'Il manque `flex-direction: column`' },
            { label: 'Il faut écrire `display: block`' },
          ],
        },
        {
          question:
            'Quelle règle place les éléments de `.menu` les uns sous les autres, avec flexbox ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`.menu { display: flex; flex-direction: column; }`', correct: true },
            { label: '`.menu { display: flex; flex-direction: row; }`' },
            { label: '`.menu { display: column; }`' },
          ],
        },
        {
          question:
            'Avec `.cartes { display: flex; }`, quels éléments de `<div class="cartes"><div><p>Kevin</p></div></div>` deviennent des éléments flex ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Seulement le `<div>`, enfant direct', correct: true },
            { label: 'Le `<div>` et le `<p>`' },
            { label: 'Seulement le `<p>`' },
          ],
        },
        {
          question: 'Par défaut, quelle hauteur prennent des éléments flex placés sur une ligne ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'La même hauteur, celle du plus haut', correct: true },
            { label: 'Chacun garde sa hauteur' },
            { label: '100 pixels' },
          ],
        },
        {
          question: 'Quelle est la valeur par défaut de `flex-direction` ?',
          explanation: 'Relis la quatrième étape.',
          options: [{ label: '`row`', correct: true }, { label: '`column`' }, { label: '`none`' }],
        },
      ],
    },

    // 13
    {
      slug: 'flexbox-repartir-l-espace',
      kind: 'lecon',
      title: 'Flexbox : répartir l’espace',
      steps: [
        {
          type: 'explication',
          content:
            '`justify-content` répartit les éléments flex **dans le sens de la ligne** : de gauche à droite, avec `flex-direction: row`.',
        },
        {
          type: 'exemple',
          content:
            'Le logo à gauche, le menu à droite : `space-between` met tout l’espace libre **entre** les éléments.',
          code: `.entete {
  display: flex;
  justify-content: space-between;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Les valeurs les plus utiles : `flex-start` (au début, comme par défaut), `center` (au centre), `flex-end` (à la fin), `space-between` (l’espace entre les éléments) et `space-around` (l’espace autour de chaque élément).',
        },
        {
          type: 'explication',
          content:
            '`align-items` place les éléments **dans l’autre sens**, de haut en bas quand ils sont en ligne : `stretch` (étirés à la même hauteur : c’est ce qui se passe par défaut), `flex-start` (en haut), `center` (centrés) ou `flex-end` (en bas).',
        },
        {
          type: 'exemple',
          content: 'Le logo et le menu, centrés de haut en bas dans l’en-tête :',
          code: `.entete {
  display: flex;
  justify-content: space-between;
  align-items: center;
}`,
          codeLanguage: 'css',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour centrer les boutons de gauche à droite : `.boutons { display: flex; justify-content: ___; }`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`center`', correct: true },
            { label: '`middle`' },
            { label: '`space`' },
            { label: '`align`' },
          ],
        },
        {
          question: 'Quelle règle met le logo à gauche et le menu à droite de l’en-tête ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            {
              label: '`.entete { display: flex; justify-content: space-between; }`',
              correct: true,
            },
            { label: '`.entete { display: flex; align-items: space-between; }`' },
            { label: '`.entete { justify-content: space-between; }`' },
          ],
        },
        {
          question:
            'Grâce écrit `.entete { display: flex; justify-content: center; }` pour centrer le logo et le menu de haut en bas. Pourquoi ça ne marche pas ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label: 'En ligne, le placement de haut en bas se règle avec `align-items`',
              correct: true,
            },
            { label: 'Il manque `flex-direction`' },
            { label: 'La valeur `center` n’existe pas' },
          ],
        },
        {
          question:
            'Sans `align-items`, comment sont placés de haut en bas des éléments flex en ligne ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Étirés à la même hauteur, comme avec `stretch`', correct: true },
            { label: 'Centrés, comme avec `center`' },
            { label: 'En bas, comme avec `flex-end`' },
          ],
        },
        {
          question: 'Que fait `space-around` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Il met de l’espace autour de chaque élément', correct: true },
            { label: 'Il colle les éléments au début' },
            { label: 'Il étire les éléments' },
          ],
        },
      ],
    },

    // 14
    {
      slug: 'flexbox-espacer-et-passer-a-la-ligne',
      kind: 'lecon',
      title: 'Flexbox : espacer et passer à la ligne',
      steps: [
        {
          type: 'explication',
          content:
            '`gap` met un espace **fixe** entre les éléments flex, sans en ajouter avant le premier ni après le dernier. C’est plus simple que des marges sur chaque élément.',
        },
        {
          type: 'exemple',
          content: '16 pixels entre chaque fiche :',
          code: `.cartes {
  display: flex;
  gap: 16px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Par défaut, les éléments flex restent tous sur **une seule ligne**, quitte à rétrécir ou à déborder. Sur un téléphone, six fiches côte à côte deviennent minuscules.',
        },
        {
          type: 'exemple',
          content:
            '`flex-wrap: wrap` autorise le passage à la ligne : les fiches qui n’ont plus de place descendent sur une nouvelle ligne.',
          code: `.cartes {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Pour qu’une fiche ne rétrécisse pas trop, donne-lui une taille de départ. Par exemple, `flex: 1 1 200px` sur chaque fiche : elle part de 200 pixels, peut grandir pour remplir la ligne, et peut rétrécir si besoin.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour 12 pixels entre chaque élément du menu : `.menu { display: flex; ___: 12px; }`',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`gap`', correct: true },
            { label: '`space`' },
            { label: '`margin`' },
            { label: '`padding`' },
          ],
        },
        {
          question: 'Quelle règle laisse les fiches passer à la ligne quand la place manque ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`.cartes { display: flex; flex-wrap: wrap; }`', correct: true },
            { label: '`.cartes { display: flex; flex-wrap: nowrap; }`' },
            { label: '`.cartes { display: flex; flex-line: wrap; }`' },
          ],
        },
        {
          question:
            'Sur téléphone, les 6 fiches de Patient sont minuscules : `.cartes { display: flex; }`. Que manque-t-il ?',
          explanation: 'Relis la troisième et la quatrième étape.',
          options: [
            { label: '`flex-wrap: wrap`, pour passer à la ligne', correct: true },
            { label: '`gap: 0`' },
            { label: '`justify-content: center`' },
          ],
        },
        {
          question: '`gap` ajoute-t-il un espace avant le premier élément ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Non, seulement entre les éléments', correct: true },
            { label: 'Oui, partout' },
            { label: 'Seulement après le dernier' },
          ],
        },
        {
          question: 'Que veut dire `flex: 1 1 200px` sur une fiche ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label: 'Elle part de 200 pixels, et peut grandir et rétrécir',
              correct: true,
            },
            { label: 'Elle mesure toujours 200 pixels' },
            { label: 'Elle est répétée 200 fois' },
          ],
        },
      ],
    },

    // 15
    {
      slug: 'un-menu-horizontal',
      kind: 'lecon',
      title: 'Un menu horizontal',
      steps: [
        {
          type: 'explication',
          content:
            'Réunissons ce que tu sais pour transformer la liste de liens du `<nav>` en un vrai menu horizontal, facile à toucher.',
        },
        {
          type: 'exemple',
          content: 'Le HTML du menu :',
          code: `<nav>
  <ul class="menu">
    <li><a href="index.html">Accueil</a></li>
    <li><a href="equipe.html">L’équipe</a></li>
    <li><a href="contact.html">Contact</a></li>
  </ul>
</nav>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content:
            'La liste devient une ligne de liens, sans puces. `padding: 0` enlève l’espace que le navigateur met à gauche des listes :',
          code: `.menu {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  list-style: none;
  padding: 0;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content: 'Chaque lien devient une grande zone à toucher :',
          code: `.menu a {
  display: block;
  padding: 12px 16px;
  background-color: #1e6091;
  color: #ffffff;
  text-decoration: none;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content:
            'Un fond plus foncé au survol et au focus. Rappel : il n’y a pas de survol sur un écran tactile, mais `:focus` aide les personnes qui naviguent au clavier.',
          code: `.menu a:hover,
.menu a:focus {
  background-color: #0f3d5e;
}`,
          codeLanguage: 'css',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour enlever les puces du menu : `.menu { display: flex; list-style: ___; }`',
          explanation: 'Relis la troisième étape, et la leçon « Les listes » du niveau débutant.',
          options: [
            { label: '`none`', correct: true },
            { label: '`hidden`' },
            { label: '`no`' },
            { label: '`0`' },
          ],
        },
        {
          question:
            'Le menu de Kevin est décalé vers la droite : `.menu { display: flex; list-style: none; }`. Que manque-t-il ?',
          explanation: 'Relis la troisième étape.',
          options: [
            {
              label:
                '`padding: 0`, pour enlever l’espace que le navigateur met à gauche des listes',
              correct: true,
            },
            { label: '`gap: 8px`' },
            { label: '`flex-wrap: wrap`' },
          ],
        },
        {
          question: 'Quelle règle vise les liens du menu, et seulement eux ?',
          explanation: 'Revois la leçon « Sélecteurs combinés ».',
          options: [
            { label: '`.menu a { padding: 12px 16px; }`', correct: true },
            { label: '`a { padding: 12px 16px; }`' },
            { label: '`.menu, a { padding: 12px 16px; }`' },
          ],
        },
        {
          question: 'Pourquoi mettre `display: block` et du padding sur les liens du menu ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Pour que toute la zone soit facile à toucher', correct: true },
            { label: 'Pour cacher les liens' },
            { label: 'Pour souligner les liens' },
          ],
        },
        {
          question: 'Pourquoi styler aussi `:focus`, et pas seulement `:hover` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label: 'Pas de survol sur un écran tactile, et `:focus` aide au clavier',
              correct: true,
            },
            { label: 'Pour que la page charge plus vite' },
            { label: 'Parce que `:focus` remplace `:visited`' },
          ],
        },
      ],
    },

    // 16
    {
      slug: 'quelle-regle-gagne',
      kind: 'lecon',
      title: 'Quelle règle gagne ?',
      steps: [
        {
          type: 'explication',
          content:
            'Au niveau débutant, tu as vu qu’à égalité de poids, la dernière règle écrite gagne. Mais quand les sélecteurs sont différents, c’est d’abord leur **poids** qui compte : on l’appelle la **spécificité**.',
        },
        {
          type: 'explication',
          content:
            'Du plus léger au plus lourd : un sélecteur de **balise** (`p`), puis de **classe** ou de pseudo-classe (`.prix`, `:hover`), puis d’**identifiant** (`#promo`). Un sélecteur plus lourd gagne, même s’il est écrit **avant**.',
        },
        {
          type: 'exemple',
          content:
            'Pour `<p class="prix">`, le texte est **vert** : la classe pèse plus que la balise, même si la règle `p` est écrite après.',
          code: `.prix {
  color: green;
}

p {
  color: navy;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Les poids se comptent : on compare d’abord le nombre d’identifiants, puis de classes, puis de balises. `.menu a` (une classe, une balise) pèse donc plus que `nav a` (deux balises), qui pèse plus que `a`.',
        },
        {
          type: 'explication',
          content:
            'L’attribut `style` du HTML passe devant les règles de la feuille de style. Et `!important` après une valeur passe devant presque tout : évite-le, car il rend la feuille de style très difficile à corriger.',
        },
        {
          type: 'explication',
          content:
            'Conseil : préfère les **classes**, avec des sélecteurs courts. Les poids restent proches, et l’ordre d’écriture suffit souvent à choisir.',
        },
      ],
      quiz: [
        {
          question:
            'Pour `<p class="prix">`, de quelle couleur est le texte ? `.prix { color: green; } p { color: navy; }`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: 'Vert', correct: true },
            { label: 'Bleu marine' },
            { label: 'Un mélange des deux' },
          ],
        },
        {
          question: 'Quel sélecteur pèse le plus ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`#promo`', correct: true },
            { label: '`.prix`' },
            { label: '`p`' },
            { label: '`li`' },
          ],
        },
        {
          question:
            'Pour un lien placé dans `<nav class="menu">`, quelle règle gagne ? `.menu a { color: white; } nav a { color: black; }`',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`.menu a`, car une classe pèse plus qu’une balise', correct: true },
            { label: '`nav a`, car elle est écrite après' },
            { label: 'Aucune des deux' },
          ],
        },
        {
          question:
            'Merveille ajoute `!important` partout pour « forcer » ses couleurs. Quel est le problème ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: 'La feuille de style devient très difficile à corriger', correct: true },
            { label: 'Les couleurs ne s’affichent plus' },
            { label: 'La page charge plus lentement' },
          ],
        },
        {
          question: 'Quand l’ordre d’écriture décide-t-il quelle règle gagne ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Quand les sélecteurs ont le même poids', correct: true },
            { label: 'Toujours' },
            { label: 'Jamais' },
          ],
        },
      ],
    },

    // 17
    {
      slug: 'recapitulatif',
      kind: 'lecon',
      title: 'Récapitulatif : la page du club',
      steps: [
        {
          type: 'explication',
          content: 'Récapitulons ce niveau avec la feuille de style de la page du FC Matonge.',
        },
        {
          type: 'exemple',
          content: 'Des tailles prévisibles, et une page centrée avec de l’espace intérieur :',
          code: `* {
  box-sizing: border-box;
}

.page {
  max-width: 700px;
  margin: 0 auto;
  padding: 16px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content: 'Le menu en flexbox :',
          code: `nav ul {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  list-style: none;
  padding: 0;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content: 'Le tableau des entraînements :',
          code: `table {
  border-collapse: collapse;
}

td {
  padding: 8px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content:
            'Les lignes alternées, et un contour visible au focus. Après ce QCM, l’exercice te demandera de mettre en page la page du club.',
          code: `tr:nth-child(even) {
  background-color: #f0f4ec;
}

button:focus {
  outline: 3px solid #1e6091;
}`,
          codeLanguage: 'css',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour placer les liens du menu côte à côte : `nav ul { display: ___; }`',
          explanation: 'Revois la leçon « Flexbox : aligner en ligne ».',
          options: [{ label: '`flex`', correct: true }, { label: '`block`' }, { label: '`row`' }],
        },
        {
          question:
            'Avec `box-sizing: border-box; width: 200px; padding: 20px;`, quelle est la largeur totale ?',
          explanation: 'Revois la leçon « Des tailles prévisibles ».',
          options: [
            { label: '200 pixels', correct: true },
            { label: '240 pixels' },
            { label: '160 pixels' },
          ],
        },
        {
          question:
            'Pourquoi la page n’est-elle pas centrée ? `.page { max-width: 700px; margin: 0; }`',
          explanation: 'Revois la leçon « L’espace extérieur : margin ».',
          options: [
            { label: 'Il faut `auto` à gauche et à droite : `margin: 0 auto`', correct: true },
            { label: 'Il faut `text-align: center`' },
            { label: 'Il manque du padding' },
          ],
        },
        {
          question: 'Quelle règle colore une ligne sur deux du tableau ?',
          explanation: 'Revois la leçon « Les pseudo-classes ».',
          options: [
            { label: '`tr:nth-child(even) { background-color: #f0f4ec; }`', correct: true },
            { label: '`tr:even { background-color: #f0f4ec; }`' },
            { label: '`tr:nth-child(2) { background-color: #f0f4ec; }`' },
          ],
        },
        {
          question: 'Quel sélecteur pèse le plus : `.menu a` ou `nav a` ?',
          explanation: 'Revois la leçon « Quelle règle gagne ? ».',
          options: [
            { label: '`.menu a`', correct: true },
            { label: '`nav a`' },
            { label: 'Ils pèsent autant' },
          ],
        },
        {
          question: 'Sur quelle couche de la boîte le fond ne s’étend-il pas ?',
          explanation: 'Revois la leçon « Le modèle de boîte ».',
          options: [
            { label: 'La marge', correct: true },
            { label: 'Le padding' },
            { label: 'La bordure' },
          ],
        },
      ],
    },
  ],

  exercise: {
    title: 'La page du FC Matonge',
    instructions: `Mets en page la page du FC Matonge avec ces valeurs :
- tous les éléments (\`*\`) : \`box-sizing: border-box\` ;
- le menu (\`nav ul\`) : en flexbox, avec un espace de \`16px\` entre les liens, et sans puces ;
- le tableau : bordures fusionnées ; les cases \`td\` : un padding de \`8px\` ;
- une ligne sur deux (\`tr:nth-child(even)\`) : le fond \`#f0f4ec\` ;
- les champs \`input\` : toute la largeur (\`100%\`) ;
- le bouton : un padding de \`12px 24px\`, et au focus (\`button:focus\`) le contour \`3px solid #1e6091\`.`,
    language: 'css',
    previewHtml: `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <title>FC Matonge</title>
  </head>
  <body>
    <nav>
      <ul>
        <li><a href="index.html">Accueil</a></li>
        <li><a href="equipe.html">L’équipe</a></li>
        <li><a href="contact.html">Contact</a></li>
      </ul>
    </nav>
    <h1>FC Matonge</h1>
    <h2>Entraînements</h2>
    <table>
      <tr><th>Jour</th><th>Heure</th></tr>
      <tr><td>Mardi</td><td>16 h</td></tr>
      <tr><td>Samedi</td><td>9 h</td></tr>
    </table>
    <h2>Inscription</h2>
    <form action="/inscription" method="post">
      <label for="nom">Ton nom</label>
      <input type="text" id="nom" name="nom" required>
      <label for="commune">Ta commune</label>
      <select id="commune" name="commune">
        <option value="kalamu">Kalamu</option>
        <option value="lemba">Lemba</option>
      </select>
      <button type="submit">Envoyer</button>
    </form>
  </body>
</html>
`,
    starterCode: `/* 1. Tous les éléments */
* {

}

/* 2. Le menu */
nav ul {

}

/* 3. Le tableau et ses cases */
table {

}

td {

}

/* 4. Une ligne sur deux */
tr:nth-child(even) {

}

/* 5. Les champs */
input {

}

/* 6. Le bouton, et le bouton au focus */
button {

}

button:focus {

}
`,
    checks: [
      {
        label: 'La largeur de tous les éléments inclut le padding et la bordure',
        kind: 'css_property',
        selector: '*',
        property: 'box-sizing',
        values: ['border-box'],
        hint: 'Revois la leçon « Des tailles prévisibles ».',
      },
      {
        label: 'Le menu est en flexbox',
        kind: 'css_property',
        selector: 'nav ul',
        property: 'display',
        values: ['flex'],
        hint: 'Revois la leçon « Flexbox : aligner en ligne ».',
      },
      {
        label: 'Les liens du menu sont espacés de `16px`',
        kind: 'css_property',
        selector: 'nav ul',
        property: 'gap',
        values: ['16px'],
        hint: 'Revois la leçon « Flexbox : espacer et passer à la ligne ».',
      },
      {
        label: 'Le menu n’a pas de puces',
        kind: 'css_property',
        selector: 'nav ul',
        property: 'list-style',
        values: ['none'],
        hint: 'Revois la leçon « Un menu horizontal ».',
      },
      {
        label: 'Les bordures du tableau sont fusionnées',
        kind: 'css_property',
        selector: 'table',
        property: 'border-collapse',
        values: ['collapse'],
        hint: 'Revois la leçon « Mettre en forme un tableau ».',
      },
      {
        label: 'Les cases `td` ont un padding de `8px`',
        kind: 'css_property',
        selector: 'td',
        property: 'padding',
        values: ['8px'],
        hint: 'Revois la leçon « L’espace intérieur : padding ».',
      },
      {
        label: 'Une ligne sur deux a le fond `#f0f4ec`',
        kind: 'css_property',
        selector: 'tr:nth-child(even)',
        property: 'background-color',
        values: ['#f0f4ec'],
        hint: 'Revois la leçon « Les pseudo-classes ».',
      },
      {
        label: 'Les champs prennent toute la largeur',
        kind: 'css_property',
        selector: 'input',
        property: 'width',
        values: ['100%'],
        hint: 'Revois la leçon « Mettre en forme un formulaire ».',
      },
      {
        label: 'Le bouton a un padding de `12px 24px`',
        kind: 'css_property',
        selector: 'button',
        property: 'padding',
        values: ['12px 24px'],
        hint: 'Revois la leçon « L’espace intérieur : padding » : deux valeurs, haut et bas puis gauche et droite.',
      },
      {
        label: 'Le bouton qui a le focus a un contour `3px solid #1e6091`',
        kind: 'css_property',
        selector: 'button:focus',
        property: 'outline',
        values: [
          '3px solid #1e6091',
          '3px #1e6091 solid',
          'solid 3px #1e6091',
          'solid #1e6091 3px',
          '#1e6091 3px solid',
          '#1e6091 solid 3px',
        ],
        hint: 'Revois la leçon « Les pseudo-classes ».',
      },
    ],
    solution: `/* 1. Tous les éléments */
* {
  box-sizing: border-box;
}

/* 2. Le menu */
nav ul {
  display: flex;
  gap: 16px;
  list-style: none;
}

/* 3. Le tableau et ses cases */
table {
  border-collapse: collapse;
}

td {
  padding: 8px;
}

/* 4. Une ligne sur deux */
tr:nth-child(even) {
  background-color: #f0f4ec;
}

/* 5. Les champs */
input {
  width: 100%;
}

/* 6. Le bouton, et le bouton au focus */
button {
  padding: 12px 24px;
}

button:focus {
  outline: 3px solid #1e6091;
}
`,
  },
})
