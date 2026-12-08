import { defineLevel } from '#services/content/define'

/**
 * Cours CSS, niveau débutant : donner du style à une page.
 * Fil rouge des exemples : la boutique Pagnes Mama Grâce.
 */
export default defineLevel({
  title: 'Donner du style à une page',
  lessons: [
    // 1
    {
      slug: 'c-est-quoi-css',
      kind: 'intro',
      title: 'C’est quoi CSS ?',
      steps: [
        {
          type: 'explication',
          content:
            'HTML décrit le **contenu** d’une page. **CSS** (*Cascading Style Sheets*, feuilles de style en cascade) décrit son **apparence** : couleurs, polices, tailles, espaces, placement. Ce cours suppose que tu connais les bases de HTML.',
        },
        {
          type: 'exemple',
          content: 'Une **règle** CSS : tous les titres `<h1>` seront rouge foncé.',
          code: `h1 {
  color: darkred;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Une règle a deux parties. Le **sélecteur** (ici `h1`) dit **quels éléments** sont concernés. Entre les accolades `{ }`, les **déclarations** disent **quoi changer**.',
        },
        {
          type: 'explication',
          content:
            'Une déclaration associe une **propriété** (`color`, la couleur du texte) à une **valeur** (`darkred`). On les sépare par deux-points `:`, et on termine par un point-virgule `;`.',
        },
        {
          type: 'explication',
          content:
            'Séparer HTML et CSS a un gros avantage : une seule feuille de style peut habiller toutes les pages d’un site. Pour changer la couleur des titres partout, tu modifies une seule ligne.',
        },
      ],
      quiz: [
        {
          question: 'À quoi sert CSS ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'À décrire l’apparence d’une page', correct: true },
            { label: 'À écrire le contenu de la page' },
            { label: 'À faire des calculs' },
          ],
        },
        {
          question: 'Dans `h1 { color: darkred; }`, quel est le sélecteur ?',
          explanation:
            'La troisième étape dit quelle partie de la règle choisit les éléments concernés.',
          options: [{ label: '`h1`', correct: true }, { label: '`color`' }, { label: '`darkred`' }],
        },
        {
          question: 'Dans `p { font-size: 18px; }`, quelle est la propriété ?',
          explanation: 'La quatrième étape présente les deux parties d’une déclaration.',
          options: [{ label: '`font-size`', correct: true }, { label: '`p`' }, { label: '`18px`' }],
        },
        {
          question: 'Complète la règle : `h2 ___ color: navy; }`',
          explanation: 'Relis la troisième étape : elle dit où s’écrivent les déclarations.',
          options: [
            { label: '`{`', correct: true },
            { label: '`(`' },
            { label: '`[`' },
            { label: '`:`' },
          ],
        },
        {
          question: 'Où est l’erreur dans `p { color = green; }` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Il faut deux-points `:` entre la propriété et la valeur', correct: true },
            { label: 'Il manque des guillemets autour de `green`' },
            { label: 'Il faut écrire `<p>` à la place de `p`' },
          ],
        },
        {
          question: 'Quel avantage y a-t-il à séparer HTML et CSS ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Une seule feuille de style peut habiller toutes les pages', correct: true },
            { label: 'La page n’a plus besoin de HTML' },
            { label: 'Le site devient plus rapide à écrire en HTML' },
          ],
        },
      ],
    },

    // 2
    {
      slug: 'relier-css-a-une-page',
      kind: 'lecon',
      title: 'Relier CSS à une page',
      steps: [
        {
          type: 'explication',
          content:
            'La meilleure façon : écrire le CSS dans un **fichier séparé**, par exemple `style.css`, et le relier à chaque page avec `<link>`, dans le `<head>`.',
        },
        {
          type: 'exemple',
          content: 'Le `<head>` d’une page reliée à `style.css` :',
          code: `<head>
  <meta charset="utf-8">
  <title>Pagnes Mama Grâce</title>
  <link rel="stylesheet" href="style.css">
</head>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Le fichier `style.css` ne contient **que du CSS** : pas de balises HTML. Le navigateur le télécharge une fois, puis le garde en mémoire (dans son **cache**) pour les autres pages du site : moins de données mobiles consommées.',
        },
        {
          type: 'exemple',
          content:
            'On peut aussi écrire du CSS dans la balise `<style>`, dans le `<head>`. Il ne vaut alors que pour cette page.',
          code: `<style>
  h1 { color: darkred; }
</style>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content:
            'Ou dans l’attribut `style` d’une balise. Il ne vaut que pour cet élément : à éviter, car le style se retrouve mélangé au contenu.',
          code: '<p style="color: green;">Livraison gratuite</p>',
          codeLanguage: 'html',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour relier la feuille de style : `<link rel="stylesheet" ___="style.css">`',
          explanation: 'Relis l’exemple de la deuxième étape.',
          options: [
            { label: '`href`', correct: true },
            { label: '`src`' },
            { label: '`file`' },
            { label: '`style`' },
          ],
        },
        {
          question:
            'Qu’est-ce qui ne va pas dans ce fichier `style.css` ? `<style> h1 { color: red; } </style>`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Un fichier CSS ne contient pas de balises HTML', correct: true },
            { label: 'Il manque `<link>` dans le fichier' },
            { label: 'Il faut écrire `.h1` à la place de `h1`' },
          ],
        },
        {
          question: 'Quel code met un seul paragraphe en vert, directement dans sa balise ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`<p style="color: green;">Promo</p>`', correct: true },
            { label: '`<p css="color: green;">Promo</p>`' },
            { label: '`<p color="green">Promo</p>`' },
          ],
        },
        {
          question: 'Quelle méthode habille toutes les pages d’un site avec un seul fichier ?',
          explanation: 'Compare la première étape avec les deux dernières.',
          options: [
            { label: 'Un fichier `.css` relié par `<link>`', correct: true },
            { label: 'L’attribut `style`' },
            { label: 'La balise `<style>`' },
          ],
        },
        {
          question: 'Pourquoi un fichier CSS séparé économise-t-il des données mobiles ?',
          explanation: 'Relis la troisième étape.',
          options: [
            {
              label: 'Le navigateur le garde en mémoire pour les autres pages du site',
              correct: true,
            },
            { label: 'Il est transformé en image' },
            { label: 'Il ne se télécharge jamais' },
          ],
        },
      ],
    },

    // 3
    {
      slug: 'ecrire-une-regle',
      kind: 'lecon',
      title: 'L’écriture d’une règle',
      steps: [
        {
          type: 'exemple',
          content: 'Une règle peut contenir plusieurs déclarations :',
          code: `p {
  color: #333333;
  font-size: 18px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Chaque déclaration se termine par un **point-virgule**. Celui de la dernière est facultatif, mais mets-le toujours : tu éviteras une erreur le jour où tu ajouteras une ligne.',
        },
        {
          type: 'explication',
          content:
            'Si une déclaration est mal écrite (propriété inconnue, valeur fausse), le navigateur l’**ignore** et passe à la suivante. La page n’affiche aucun message d’erreur : la règle semble simplement « ne pas marcher ».',
        },
        {
          type: 'exemple',
          content:
            'Un **commentaire** CSS s’écrit entre `/*` et `*/`. Il peut tenir sur plusieurs lignes.',
          code: `/* Couleurs de la boutique */
h1 {
  color: darkred; /* rouge foncé */
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Les espaces et les retours à la ligne ne comptent pas pour le navigateur. Comme en HTML, on écrit une déclaration par ligne, décalée de 2 espaces, pour que le code soit facile à lire.',
        },
      ],
      quiz: [
        {
          question:
            'Pourquoi la taille n’est-elle pas appliquée ? `p { color: navy font-size: 18px; }`',
          explanation: 'Relis la deuxième et la troisième étape.',
          options: [
            { label: 'Il manque un point-virgule après `navy`', correct: true },
            { label: 'Il manque des guillemets' },
            { label: 'Il faut une règle par propriété' },
          ],
        },
        {
          question: 'Complète ce commentaire : `___ Couleurs du menu */`',
          explanation: 'Relis l’exemple de la quatrième étape.',
          options: [
            { label: '`/*`', correct: true },
            { label: '`<!--`' },
            { label: '`//`' },
            { label: '`#`' },
          ],
        },
        {
          question: 'Quelle règle est bien écrite ?',
          explanation: 'Relis l’exemple de la première étape, puis la deuxième étape.',
          options: [
            { label: '`h2 { color: navy; font-size: 24px; }`', correct: true },
            { label: '`h2 { color: navy, font-size: 24px }`' },
            { label: '`h2 ( color: navy; font-size: 24px; )`' },
          ],
        },
        {
          question: 'Que fait le navigateur d’une déclaration mal écrite ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Il l’ignore et passe à la suivante', correct: true },
            { label: 'Il affiche un message d’erreur' },
            { label: 'Il n’affiche pas la page' },
          ],
        },
        {
          question: 'Le point-virgule de la dernière déclaration est-il obligatoire ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: 'Non, mais il vaut mieux toujours le mettre', correct: true },
            { label: 'Oui, sinon la règle est ignorée' },
            { label: 'Non, et il est interdit' },
          ],
        },
      ],
    },

    // 4
    {
      slug: 'selectionner-des-balises',
      kind: 'lecon',
      title: 'Sélectionner des balises',
      steps: [
        {
          type: 'explication',
          content:
            'Le sélecteur le plus simple est le **nom d’une balise** : `p` vise **tous** les paragraphes de la page, `li` tous les éléments de liste.',
        },
        {
          type: 'exemple',
          content: 'Tous les `<li>` de la page deviennent gris foncé :',
          code: `li {
  color: #444444;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Pour donner le même style à plusieurs balises, on les **groupe**, séparées par des virgules : `h1, h2, h3`. C’est plus court que trois règles identiques.',
        },
        {
          type: 'exemple',
          content: 'Les titres `<h1>` et `<h2>` partagent la même police :',
          code: `h1,
h2 {
  font-family: Georgia, serif;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Le sélecteur `body` vise le corps de la page. Une partie des styles qu’on y met (la couleur du texte, la police) passent à tout ce qu’il contient : tu le verras dans la leçon « Héritage et cascade ».',
        },
      ],
      quiz: [
        {
          question: 'Quelle règle vise tous les paragraphes ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`p { color: navy; }`', correct: true },
            { label: '`<p> { color: navy; }`' },
            { label: '`.p { color: navy; }`' },
          ],
        },
        {
          question: 'Complète pour viser à la fois `h2` et `h3` : `h2___ h3 { color: navy; }`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`,`', correct: true },
            { label: '`;`' },
            { label: '`.`' },
            { label: '`et`' },
          ],
        },
        {
          question: 'Pourquoi cette règle ne fait-elle rien ? `paragraphe { color: navy; }`',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`paragraphe` n’est pas un nom de balise HTML', correct: true },
            { label: 'Il manque des guillemets' },
            { label: 'Il faut l’écrire en majuscules' },
          ],
        },
        {
          question: 'Que vise le sélecteur `li` ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Tous les éléments de liste de la page', correct: true },
            { label: 'Seulement le premier élément de liste' },
            { label: 'Seulement les listes numérotées' },
          ],
        },
        {
          question: 'Pourquoi écrire `h1, h2 { … }` plutôt que deux règles ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Pour donner le même style sans répéter la règle', correct: true },
            { label: 'Pour transformer les `h2` en `h1`' },
            { label: 'Pour cacher les `h2`' },
          ],
        },
      ],
    },

    // 5
    {
      slug: 'classes-et-identifiants',
      kind: 'lecon',
      title: 'Classes et identifiants en CSS',
      steps: [
        {
          type: 'explication',
          content:
            'Pour viser **certains** éléments seulement, on utilise les attributs `class` et `id` du HTML.',
        },
        {
          type: 'exemple',
          content: 'Dans la page de la boutique :',
          code: `<p class="prix">Wax hollandais : 25 000 FC</p>
<p id="promo">-20 % ce samedi !</p>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content:
            'Un **point** devant le nom vise une **classe** : tous les éléments qui ont `class="prix"`.',
          code: `.prix {
  font-weight: bold;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content:
            'Un **dièse** devant le nom vise un **identifiant** : l’élément qui a `id="promo"`.',
          code: `#promo {
  color: darkred;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Pour le style, on préfère les **classes** : elles servent plusieurs fois, et une règle avec un `id` est difficile à remplacer par une autre règle (tu verras pourquoi au niveau intermédiaire). Garde l’`id` pour un élément unique, les ancres et JavaScript.',
        },
        {
          type: 'explication',
          content:
            'On peut combiner une balise et une classe, sans espace : `p.prix` vise seulement les paragraphes qui ont la classe `prix`.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour viser les éléments qui ont `class="prix"` : `___prix { font-weight: bold; }`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`.`', correct: true },
            { label: '`#`' },
            { label: '`@`' },
            { label: '`&`' },
          ],
        },
        {
          question: 'Quelle règle vise l’élément `<p id="promo">` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`#promo { color: darkred; }`', correct: true },
            { label: '`.promo { color: darkred; }`' },
            { label: '`promo { color: darkred; }`' },
          ],
        },
        {
          question:
            'Pourquoi cette règle ne touche-t-elle pas `<span class="prix">` ? `prix { color: green; }`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Il manque le point devant `prix`', correct: true },
            { label: 'Il manque un dièse devant `prix`' },
            { label: 'Il faut des guillemets autour de `prix`' },
          ],
        },
        {
          question: 'Que vise le sélecteur `p.prix` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Les paragraphes qui ont la classe `prix`', correct: true },
            { label: 'Tous les paragraphes, et tous les éléments de classe `prix`' },
            { label: 'Les éléments `prix` placés dans un paragraphe' },
          ],
        },
        {
          question: 'Pour styler les 10 prix de la boutique, que choisir ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: 'Une classe', correct: true },
            { label: 'Un identifiant' },
            { label: 'Dix identifiants différents' },
          ],
        },
      ],
    },

    // 6
    {
      slug: 'les-couleurs',
      kind: 'lecon',
      title: 'Les couleurs',
      steps: [
        {
          type: 'explication',
          content:
            'La propriété `color` change la couleur du **texte**. Une couleur peut s’écrire de plusieurs façons.',
        },
        {
          type: 'exemple',
          content:
            'Un **nom de couleur**, en anglais : `red`, `green`, `navy`, `darkred`, `white`… Il en existe plus de 150.',
          code: `h1 {
  color: darkred;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content:
            'Un **code hexadécimal** : un dièse `#` suivi de 6 caractères, des chiffres de `0` à `9` et des lettres de `a` à `f`.',
          code: `h1 {
  color: #8b1e3f;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Les 6 caractères vont par paires : rouge, vert, bleu (`#RRVVBB`). `00` veut dire « pas du tout », `ff` « au maximum ». Ainsi `#ff0000` est rouge, `#000000` noir et `#ffffff` blanc. `#f00` est l’écriture courte de `#ff0000`.',
        },
        {
          type: 'exemple',
          content:
            'La fonction `rgb()` donne les trois mêmes quantités avec des nombres de 0 à 255. `rgb(139, 30, 63)` est la même couleur que `#8b1e3f`.',
          code: `h1 {
  color: rgb(139, 30, 63);
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Les outils de couleur (dans les éditeurs de code ou en ligne) donnent ces codes : tu n’as pas à les calculer de tête. L’important est de savoir les lire et les recopier sans erreur.',
        },
      ],
      quiz: [
        {
          question: 'Quelle règle écrit le texte des titres `<h2>` en bleu marine ?',
          explanation: 'Relis la première étape : elle donne le nom de la propriété.',
          options: [
            { label: '`h2 { color: navy; }`', correct: true },
            { label: '`h2 { colour: navy; }`' },
            { label: '`h2 { text: navy; }`' },
          ],
        },
        {
          question: 'Complète le code hexadécimal du noir : `color: #___;`',
          explanation: 'Relis la quatrième étape : ce que veulent dire `00` et `ff`.',
          options: [
            { label: '`000000`', correct: true },
            { label: '`ffffff`' },
            { label: '`ff0000`' },
            { label: '`noir`' },
          ],
        },
        {
          question: 'Pourquoi cette couleur est-elle ignorée ? `p { color: 8b1e3f; }`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Il manque le dièse `#`', correct: true },
            { label: 'Il faut des guillemets' },
            { label: 'Les lettres sont interdites dans une couleur' },
          ],
        },
        {
          question: 'Quelle couleur donne `color: #ff0000;` ?',
          explanation: 'Relis la quatrième étape : dans quel ordre vont les paires de caractères ?',
          options: [
            { label: 'Rouge', correct: true },
            { label: 'Vert' },
            { label: 'Bleu' },
            { label: 'Noir' },
          ],
        },
        {
          question: 'Quelle est l’écriture courte de `#ff0000` ?',
          explanation: 'Relis la fin de la quatrième étape.',
          options: [{ label: '`#f00`', correct: true }, { label: '`#ff0`' }, { label: '`#f0`' }],
        },
        {
          question: '`rgb(139, 30, 63)` et `#8b1e3f` donnent-ils la même couleur ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: 'Oui, ce sont deux écritures de la même couleur', correct: true },
            { label: 'Non, `rgb()` donne une couleur plus claire' },
            { label: 'Non, `rgb()` ne marche pas pour le texte' },
          ],
        },
      ],
    },

    // 7
    {
      slug: 'la-couleur-de-fond',
      kind: 'lecon',
      title: 'La couleur de fond',
      steps: [
        {
          type: 'explication',
          content:
            '`background-color` change la couleur de **fond** d’un élément : le rectangle qui se trouve derrière son contenu.',
        },
        {
          type: 'exemple',
          content: 'Un fond crème pour la page, et un bandeau foncé derrière le titre :',
          code: `body {
  background-color: #fff8e7;
}

h1 {
  background-color: #8b1e3f;
  color: #ffffff;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Avec `body`, le fond couvre toute la page. Avec un titre ou un paragraphe, il couvre toute la largeur de l’élément, car les titres et les paragraphes prennent toute la largeur disponible.',
        },
        {
          type: 'explication',
          content:
            'Le **contraste** compte : un texte clair sur un fond clair est illisible, surtout au soleil sur un téléphone. Choisis un texte foncé sur un fond clair, ou l’inverse.',
        },
        {
          type: 'explication',
          content:
            'Les règles d’accessibilité du web (les WCAG) demandent un **rapport de contraste** d’au moins **4,5 pour 1** entre un texte courant et son fond. Des outils gratuits le calculent pour toi.',
        },
      ],
      quiz: [
        {
          question: 'Quelle règle met un fond crème à toute la page ?',
          explanation: 'Relis la première étape et l’exemple de la deuxième.',
          options: [
            { label: '`body { background-color: #fff8e7; }`', correct: true },
            { label: '`body { color: #fff8e7; }`' },
            { label: '`body { background-colour: #fff8e7; }`' },
          ],
        },
        {
          question:
            'Complète pour un texte blanc sur fond foncé : `h1 { background-color: #8b1e3f; ___: #ffffff; }`',
          explanation:
            'Souviens-toi de la leçon « Les couleurs » : quelle propriété change la couleur du texte ?',
          options: [
            { label: '`color`', correct: true },
            { label: '`background-color`' },
            { label: '`text-color`' },
            { label: '`font-color`' },
          ],
        },
        {
          question:
            'Pourquoi ce texte est-il difficile à lire ? `p { color: #eeeeee; background-color: #ffffff; }`',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label: 'Texte très clair sur fond blanc : le contraste est trop faible',
              correct: true,
            },
            { label: 'La propriété `color` est mal écrite' },
            { label: 'Il manque un point-virgule' },
          ],
        },
        {
          question:
            'Quel rapport de contraste minimal les règles d’accessibilité demandent-elles pour un texte courant ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '4,5 pour 1', correct: true },
            { label: '1 pour 1' },
            { label: '100 pour 1' },
          ],
        },
        {
          question: 'Jusqu’où s’étend le fond de `h1 { background-color: navy; }` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Sur toute la largeur du titre', correct: true },
            { label: 'Seulement derrière les lettres' },
            { label: 'Sur toute la page' },
          ],
        },
      ],
    },

    // 8
    {
      slug: 'les-polices',
      kind: 'lecon',
      title: 'Les polices',
      steps: [
        {
          type: 'explication',
          content:
            '`font-family` choisit la **police**, c’est-à-dire la forme des lettres. On donne une **liste**, séparée par des virgules : le navigateur utilise la première police de la liste qui est disponible.',
        },
        {
          type: 'exemple',
          content: 'Arial, sinon Helvetica, sinon une police sans empattements :',
          code: `body {
  font-family: Arial, Helvetica, sans-serif;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Le dernier mot de la liste est une **famille générique** : `sans-serif` (lettres sans empattements, comme Arial), `serif` (avec empattements, comme Times), `monospace` (lettres de même largeur, pour le code). Elle sert de **secours** : le navigateur en a toujours une.',
        },
        {
          type: 'explication',
          content:
            'On conseille de mettre entre guillemets un nom de police qui contient des espaces : `"Times New Roman"`. Les familles génériques, elles, s’écrivent **sans** guillemets : `"sans-serif"`, entre guillemets, serait pris pour le nom d’une police.',
        },
        {
          type: 'explication',
          content:
            'On peut télécharger des polices sur Internet, mais chacune pèse lourd et ralentit la page. Pour des visiteurs aux forfaits limités, les polices **déjà installées** sur l’appareil sont un bon choix : une liste qui se termine par une famille générique, comme `font-family: Arial, sans-serif;`, n’a rien à télécharger.',
        },
      ],
      quiz: [
        {
          question:
            'Quelle règle donne à toute la page la police Arial, avec une famille de secours ?',
          explanation: 'Relis la première et la troisième étape : l’ordre de la liste compte.',
          options: [
            { label: '`body { font-family: Arial, sans-serif; }`', correct: true },
            { label: '`body { font-family: sans-serif, Arial; }`' },
            { label: '`body { font-family: Arial; }`' },
          ],
        },
        {
          question:
            'Complète avec une famille de secours à lettres de même largeur, pour du code : `code { font-family: Consolas, ___; }`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`monospace`', correct: true },
            { label: '`serif`' },
            { label: '`sans-serif`' },
            { label: '`code`' },
          ],
        },
        {
          question:
            'Pourquoi la famille de secours ne marche-t-elle pas ? `p { font-family: Arial, "sans-serif"; }`',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label: 'Entre guillemets, `sans-serif` n’est plus la famille générique',
              correct: true,
            },
            { label: 'Il manque un point-virgule après `Arial`' },
            { label: '`Arial` doit être entre guillemets' },
          ],
        },
        {
          question:
            'Comment le navigateur choisit-il la police dans `Arial, Helvetica, sans-serif` ?',
          explanation: 'Relis la première étape.',
          options: [
            {
              label: 'Il utilise la première police de la liste qui est disponible',
              correct: true,
            },
            { label: 'Il mélange les trois polices' },
            { label: 'Il prend toujours la dernière' },
          ],
        },
        {
          question: 'Pourquoi les polices déjà installées conviennent-elles à nos visiteurs ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Elles sont déjà installées : rien à télécharger', correct: true },
            { label: 'Elles sont obligatoires' },
            { label: 'Elles sont plus grandes' },
          ],
        },
      ],
    },

    // 9
    {
      slug: 'la-taille-du-texte',
      kind: 'lecon',
      title: 'La taille du texte',
      steps: [
        {
          type: 'explication',
          content:
            '`font-size` règle la **taille** du texte. Par défaut, la plupart des navigateurs affichent le texte courant à **16 pixels** (`16px`).',
        },
        {
          type: 'exemple',
          content: 'Des paragraphes un peu plus grands :',
          code: `p {
  font-size: 18px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Le pixel (`px`) est une taille **fixe**. Or certaines personnes agrandissent le texte dans les réglages de leur navigateur. L’unité `rem` respecte ce réglage.',
        },
        {
          type: 'exemple',
          content:
            '`1rem` vaut la taille de base du texte (en général 16 pixels). `2rem` fait le double, `0.875rem` un peu moins.',
          code: `h1 {
  font-size: 2rem;
}

.note {
  font-size: 0.875rem;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Attention : en CSS, les **décimales** s’écrivent toujours avec un **point**, jamais avec une virgule : `1.5rem` et non `1,5rem`. Une virgule rend la valeur invalide, et le navigateur ignore la déclaration. Et il n’y a **pas d’espace** entre le nombre et l’unité : `18px`, pas `18 px`.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour des titres deux fois plus grands que le texte de base : `h1 { font-size: ___; }`',
          explanation: 'Relis la quatrième et la cinquième étape.',
          options: [
            { label: '`2rem`', correct: true },
            { label: '`2`' },
            { label: '`2 rem`' },
            { label: '`2,0rem`' },
          ],
        },
        {
          question: 'Pourquoi cette taille est-elle ignorée ? `p { font-size: 1,5rem; }`',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'La virgule doit être un point', correct: true },
            { label: 'Il faut des guillemets' },
            { label: 'L’unité `rem` n’existe pas' },
          ],
        },
        {
          question: 'Et celle-ci ? `p { font-size: 18 px; }`',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Il ne faut pas d’espace entre le nombre et l’unité', correct: true },
            { label: 'Il faut écrire `PX` en majuscules' },
            { label: 'Il faut utiliser `rem`' },
          ],
        },
        {
          question: 'Quelle est la taille de base du texte dans la plupart des navigateurs ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: '16 pixels', correct: true },
            { label: '10 pixels' },
            { label: '100 pixels' },
          ],
        },
        {
          question: 'Pourquoi préférer `rem` à `px` pour la taille du texte ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`rem` respecte la taille de texte choisie par le visiteur', correct: true },
            { label: '`rem` est plus court à écrire' },
            { label: '`px` ne marche pas sur téléphone' },
          ],
        },
      ],
    },

    // 10
    {
      slug: 'gras-et-italique',
      kind: 'lecon',
      title: 'Gras et italique',
      steps: [
        {
          type: 'explication',
          content:
            '`font-weight` règle l’**épaisseur** des lettres. Les deux mots-clés les plus utiles : `normal` et `bold` (gras).',
        },
        {
          type: 'exemple',
          content: 'Les prix de la boutique en gras :',
          code: `.prix {
  font-weight: bold;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'On peut aussi utiliser des nombres, de `100` (très fin) à `900` (très épais) : `400` vaut `normal`, et `700` vaut `bold`. Si la police n’a pas l’épaisseur demandée, le navigateur choisit une épaisseur voisine qu’elle propose.',
        },
        {
          type: 'exemple',
          content: '`font-weight: normal` enlève le gras que le navigateur met aux titres :',
          code: `h1 {
  font-weight: normal;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            '`font-style: italic` met le texte en italique, et `font-style: normal` l’enlève (par exemple sur un `<em>`). Rappel du cours HTML : `<strong>` et `<em>` donnent un **sens** au texte ; CSS ne change que son apparence.',
        },
      ],
      quiz: [
        {
          question: 'Quelle règle met les prix en gras ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`.prix { font-weight: bold; }`', correct: true },
            { label: '`.prix { font-style: bold; }`' },
            { label: '`.prix { font-weight: italic; }`' },
          ],
        },
        {
          question: 'Complète avec le nombre qui vaut `bold` : `font-weight: ___;`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`700`', correct: true },
            { label: '`400`' },
            { label: '`100`' },
            { label: '`1000`' },
          ],
        },
        {
          question: 'Pourquoi ce texte n’est-il pas en italique ? `.note { font-weight: italic; }`',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'L’italique se règle avec `font-style`', correct: true },
            { label: 'Il faut écrire `Italic`' },
            { label: 'Il manque un dièse' },
          ],
        },
        {
          question: 'Quelle règle enlève le gras des titres `<h2>` ?',
          explanation: 'Relis l’exemple de la quatrième étape.',
          options: [
            { label: '`h2 { font-weight: normal; }`', correct: true },
            { label: '`h2 { font-style: normal; }`' },
            { label: '`h2 { font-weight: none; }`' },
          ],
        },
        {
          question: 'Pour un mot vraiment important dans le texte, que faut-il utiliser ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'La balise `<strong>`, en HTML', correct: true },
            { label: 'Seulement `font-weight: bold`, en CSS' },
            { label: 'Une couleur rouge' },
          ],
        },
      ],
    },

    // 11
    {
      slug: 'alignement-et-soulignement',
      kind: 'lecon',
      title: 'Alignement et soulignement',
      steps: [
        {
          type: 'explication',
          content:
            '`text-align` aligne le texte **dans** son élément : `left` (à gauche, par défaut en français), `center`, `right` ou `justify`.',
        },
        {
          type: 'exemple',
          content: 'Le titre principal centré :',
          code: `h1 {
  text-align: center;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            '`justify` étire les lignes pour remplir toute la largeur. Les espaces irréguliers entre les mots gênent la lecture, en particulier pour les personnes dyslexiques, et ils sont encore plus visibles sur un écran étroit : préfère `left` pour les longs textes.',
        },
        {
          type: 'explication',
          content:
            '`text-decoration` ajoute ou enlève un trait : `underline` (souligné), `line-through` (barré), `none` (aucun). Les liens sont soulignés par défaut.',
        },
        {
          type: 'exemple',
          content: 'Un ancien prix barré, pendant les soldes :',
          code: `.ancien-prix {
  text-decoration: line-through;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Si tu enlèves le soulignement des liens avec `text-decoration: none`, garde un autre repère visible, comme une couleur bien différente du texte : le visiteur doit savoir où toucher.',
        },
      ],
      quiz: [
        {
          question: 'Complète pour centrer le titre : `h1 { text-align: ___; }`',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`center`', correct: true },
            { label: '`middle`' },
            { label: '`centre`' },
            { label: '`justify`' },
          ],
        },
        {
          question: 'Quelle règle barre l’ancien prix ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`.ancien-prix { text-decoration: line-through; }`', correct: true },
            { label: '`.ancien-prix { text-decoration: underline; }`' },
            { label: '`.ancien-prix { text-align: line-through; }`' },
          ],
        },
        {
          question:
            'Kevin écrit `a { text-align: none; }` pour enlever le soulignement des liens. Pourquoi ça ne marche pas ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Le soulignement se règle avec `text-decoration`', correct: true },
            { label: 'Il faut écrire `#a`' },
            { label: 'La valeur `none` n’existe pas' },
          ],
        },
        {
          question: 'Pourquoi éviter `justify` pour un long texte ?',
          explanation: 'Relis la troisième étape.',
          options: [
            {
              label: 'Les espaces irréguliers entre les mots gênent la lecture',
              correct: true,
            },
            { label: 'Il cache une partie du texte' },
            { label: 'Il ne fonctionne qu’avec `<h1>`' },
          ],
        },
        {
          question: 'Tu enlèves le soulignement des liens. Que faut-il garder ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Un autre repère visible, comme une couleur différente', correct: true },
            { label: 'Rien de particulier' },
            { label: 'Un texte en majuscules' },
          ],
        },
      ],
    },

    // 12
    {
      slug: 'interligne-et-espacement',
      kind: 'lecon',
      title: 'Interligne et espacement',
      steps: [
        {
          type: 'explication',
          content:
            '`line-height` règle la **hauteur des lignes**, donc l’espace entre deux lignes d’un même paragraphe. Un texte trop serré fatigue les yeux.',
        },
        {
          type: 'exemple',
          content:
            'Un nombre **sans unité** multiplie la taille du texte : avec `1.5`, chaque ligne est une fois et demie plus haute que le texte.',
          code: `p {
  line-height: 1.5;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Pour un texte courant, une valeur d’au moins `1.5` est confortable. On conseille le nombre sans unité : il suit automatiquement la taille du texte, même si elle change.',
        },
        {
          type: 'explication',
          content:
            '`letter-spacing` règle l’espace **entre les lettres**. Utilise-le peu : un petit espacement aide un titre en majuscules, mais trop d’espace rend les mots difficiles à lire.',
        },
        {
          type: 'exemple',
          content: 'Les lettres des sous-titres un peu espacées :',
          code: `h2 {
  letter-spacing: 1px;
}`,
          codeLanguage: 'css',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour des lignes une fois et demie plus hautes que le texte : `p { line-height: ___; }`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`1.5`', correct: true },
            { label: '`1,5`' },
            { label: '`150`' },
            { label: '`1.5 px`' },
          ],
        },
        {
          question: 'Quelle règle espace un peu les lettres des titres `<h2>` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`h2 { letter-spacing: 1px; }`', correct: true },
            { label: '`h2 { line-height: 1px; }`' },
            { label: '`h2 { letter-space: 1px; }`' },
          ],
        },
        {
          question: 'Le texte de Grâce est tout serré : `p { line-height: 0.8; }`. Pourquoi ?',
          explanation: 'Relis la deuxième et la troisième étape.',
          options: [
            {
              label: 'La valeur est trop petite : les lignes sont moins hautes que le texte',
              correct: true,
            },
            { label: '`line-height` n’accepte pas de nombre' },
            { label: 'Il manque l’unité `px`' },
          ],
        },
        {
          question: 'Pourquoi conseille-t-on un `line-height` sans unité ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Il suit la taille du texte, même si elle change', correct: true },
            { label: 'Il est plus court à écrire' },
            { label: 'Les unités sont interdites pour cette propriété' },
          ],
        },
        {
          question: 'Que règle `letter-spacing` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'L’espace entre les lettres', correct: true },
            { label: 'L’espace entre les lignes' },
            { label: 'La taille des lettres' },
          ],
        },
      ],
    },

    // 13
    {
      slug: 'les-unites',
      kind: 'lecon',
      title: 'Les unités',
      steps: [
        {
          type: 'explication',
          content:
            'Beaucoup de valeurs CSS sont des **longueurs** : un nombre suivi d’une **unité**. Tu en connais déjà deux, `px` et `rem`. Voici quand utiliser chacune.',
        },
        {
          type: 'explication',
          content:
            '`px` (pixel) : une taille fixe. Pratique pour les petits détails qui ne doivent pas changer, comme l’épaisseur d’une bordure ou un petit arrondi.',
        },
        {
          type: 'explication',
          content:
            '`rem` : relatif à la taille du texte de base de la page (en général 16 pixels). Le bon choix pour la taille du texte, car il respecte les réglages du visiteur.',
        },
        {
          type: 'explication',
          content:
            '`em` : relatif à la taille du texte de l’élément (de son parent, quand on l’utilise pour `font-size`). Pratique pour un espace qui doit grandir avec le texte. Attention : des `em` placés les uns dans les autres se multiplient.',
        },
        {
          type: 'exemple',
          content:
            '`%` : un pourcentage de la taille de son **conteneur**. Ici, l’image prend la moitié de la largeur de l’élément qui la contient :',
          code: `img {
  width: 50%;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Une longueur nulle peut s’écrire `0`, sans unité : zéro pixel ou zéro `rem`, c’est pareil. Pour toute autre longueur, l’unité est obligatoire.',
        },
      ],
      quiz: [
        {
          question: 'Quelle unité respecte la taille de texte choisie par le visiteur ?',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '`rem`', correct: true }, { label: '`px`' }, { label: '`cm`' }],
        },
        {
          question:
            'Complète pour que l’image prenne la moitié de la largeur de son conteneur : `img { width: ___; }`',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: '`50%`', correct: true },
            { label: '`50px`' },
            { label: '`0.5`' },
            { label: '`50`' },
          ],
        },
        {
          question: 'Pourquoi cette déclaration est-elle ignorée ? `h1 { font-size: 24; }`',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Il manque l’unité', correct: true },
            { label: 'Il faut des guillemets' },
            { label: 'La valeur 24 est trop grande' },
          ],
        },
        {
          question:
            'Quelle unité convient à l’épaisseur d’une fine bordure, qui ne doit pas changer ?',
          explanation: 'Relis la deuxième étape.',
          options: [{ label: '`px`', correct: true }, { label: '`%`' }, { label: '`em`' }],
        },
        {
          question: 'Faut-il une unité pour écrire une longueur nulle ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Non, `0` peut s’écrire sans unité', correct: true },
            { label: 'Oui, toujours' },
            { label: 'Oui, seulement `px`' },
          ],
        },
      ],
    },

    // 14
    {
      slug: 'les-bordures',
      kind: 'lecon',
      title: 'Les bordures',
      steps: [
        {
          type: 'explication',
          content:
            '`border` trace une **bordure** autour d’un élément. On la décrit avec trois valeurs : l’**épaisseur**, le **style** du trait et la **couleur**.',
        },
        {
          type: 'exemple',
          content: 'Une bordure de 2 pixels, en trait plein, rouge foncé, autour des images :',
          code: `img {
  border: 2px solid #8b1e3f;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Les styles de trait les plus utiles : `solid` (plein), `dashed` (tirets) et `dotted` (pointillés). Sans style, la bordure ne s’affiche pas : c’est la seule des trois valeurs qu’on ne peut pas oublier.',
        },
        {
          type: 'exemple',
          content:
            'On peut tracer un seul côté avec `border-top`, `border-right`, `border-bottom` ou `border-left` :',
          code: `.promo {
  border-bottom: 3px dashed #8b1e3f;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            '`border-radius` **arrondit les coins**. Plus la valeur est grande, plus l’arrondi est grand. Il fonctionne même sans bordure, par exemple sur une image ou sur un fond de couleur.',
        },
        {
          type: 'exemple',
          content:
            'Des coins arrondis de 8 pixels ; avec `50%`, un élément carré devient un cercle :',
          code: `img {
  border-radius: 8px;
}

.badge {
  border-radius: 50%;
}`,
          codeLanguage: 'css',
        },
      ],
      quiz: [
        {
          question: 'Quelle règle trace une bordure pleine de 1 pixel, grise, autour des images ?',
          explanation:
            'Relis la première et la troisième étape : quelle valeur faut-il pour qu’une bordure s’affiche ?',
          options: [
            { label: '`img { border: 1px solid gray; }`', correct: true },
            { label: '`img { border: 1px gray; }`' },
            { label: '`img { border-radius: 1px solid gray; }`' },
          ],
        },
        {
          question: 'Complète pour une bordure en pointillés : `.note { border: 2px ___ navy; }`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`dotted`', correct: true },
            { label: '`dashed`' },
            { label: '`solid`' },
            { label: '`points`' },
          ],
        },
        {
          question: 'Dans `border: 3px dashed #8b1e3f;`, quelle valeur donne l’épaisseur ?',
          explanation: 'Relis la première étape : elle présente les trois valeurs d’une bordure.',
          options: [
            { label: '`3px`', correct: true },
            { label: '`dashed`' },
            { label: '`#8b1e3f`' },
          ],
        },
        {
          question: 'Quelle règle trace un trait seulement sous les titres `<h2>` ?',
          explanation: 'Relis l’exemple de la quatrième étape.',
          options: [
            { label: '`h2 { border-bottom: 2px solid navy; }`', correct: true },
            { label: '`h2 { border-down: 2px solid navy; }`' },
            { label: '`h2 { border: bottom 2px solid navy; }`' },
          ],
        },
        {
          question: 'Complète pour arrondir les coins de l’image : `img { ___: 8px; }`',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: '`border-radius`', correct: true },
            { label: '`border-round`' },
            { label: '`radius`' },
            { label: '`corner`' },
          ],
        },
        {
          question: '`border-radius` fonctionne-t-il sans bordure ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: 'Oui, par exemple sur une image ou un fond de couleur', correct: true },
            { label: 'Non, jamais' },
            { label: 'Seulement avec une bordure `dashed`' },
          ],
        },
      ],
    },

    // 15
    {
      slug: 'les-etats-des-liens',
      kind: 'lecon',
      title: 'Les états des liens',
      steps: [
        {
          type: 'explication',
          content:
            'Un lien passe par plusieurs **états**. Les **pseudo-classes** permettent de styler chacun : elles s’écrivent juste après le sélecteur, avec deux-points, comme `a:hover`.',
        },
        {
          type: 'exemple',
          content: 'La couleur des liens, et celle des liens déjà visités :',
          code: `a {
  color: #8b1e3f;
}

a:visited {
  color: #5a2a82;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            '`:hover` s’applique quand la souris **survole** l’élément. Attention : sur un écran tactile, il n’y a pas de souris. Ne mets jamais une information importante seulement au survol.',
        },
        {
          type: 'exemple',
          content: 'Le même style au survol et au focus, grâce à un sélecteur groupé :',
          code: `a:hover,
a:focus {
  background-color: #ffe4a8;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            '`:focus` s’applique à l’élément qui a le **focus**, par exemple un lien atteint avec la touche Tab du clavier. Les personnes qui naviguent au clavier en ont besoin pour savoir où elles sont : ne supprime jamais ce repère sans le remplacer.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour changer la couleur des liens déjà visités : `a___ { color: purple; }`',
          explanation: 'Relis l’exemple de la deuxième étape.',
          options: [
            { label: '`:visited`', correct: true },
            { label: '`.visited`' },
            { label: '`:hover`' },
            { label: '`#visited`' },
          ],
        },
        {
          question: 'Quelle règle donne un fond jaune clair au lien survolé ?',
          explanation: 'Relis la première étape : comment s’écrit une pseudo-classe ?',
          options: [
            { label: '`a:hover { background-color: #ffe4a8; }`', correct: true },
            { label: '`a.hover { background-color: #ffe4a8; }`' },
            { label: '`a hover { background-color: #ffe4a8; }`' },
          ],
        },
        {
          question: 'Quel sélecteur vise un lien atteint avec la touche Tab ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`a:focus`', correct: true },
            { label: '`a:tab`' },
            { label: '`a:visited`' },
          ],
        },
        {
          question:
            'Merveille affiche le prix d’un pagne seulement quand la souris le survole. Quel problème sur téléphone ?',
          explanation: 'Relis la troisième étape.',
          options: [
            {
              label: 'Sur un écran tactile, il n’y a pas de survol : le prix reste caché',
              correct: true,
            },
            { label: 'Aucun problème' },
            { label: 'Le prix s’affiche deux fois' },
          ],
        },
        {
          question: 'Pourquoi garder un style visible pour `:focus` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label: 'Les personnes qui naviguent au clavier doivent voir où elles sont',
              correct: true,
            },
            { label: 'Pour décorer la page' },
            { label: 'Pour que la page charge plus vite' },
          ],
        },
      ],
    },

    // 16
    {
      slug: 'les-listes',
      kind: 'lecon',
      title: 'Les listes',
      steps: [
        {
          type: 'explication',
          content:
            '`list-style-type` change la **puce** d’une liste à puces, ou le **type de numéro** d’une liste numérotée.',
        },
        {
          type: 'exemple',
          content: 'Des puces carrées :',
          code: `ul {
  list-style-type: square;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Pour les listes à puces : `disc` (rond plein, par défaut), `circle` (rond vide), `square` (carré). Pour les listes numérotées : `decimal` (1, 2, 3, par défaut), `upper-roman` (I, II, III), `lower-alpha` (a, b, c).',
        },
        {
          type: 'exemple',
          content: '`list-style: none` enlève les puces. On s’en sert souvent pour un menu :',
          code: `.menu {
  list-style: none;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            '`list-style` est une propriété **raccourcie** : elle règle en une fois le type de puce et d’autres détails de la liste. Avec la valeur `none`, il n’y a plus ni puce ni numéro. Attention : le navigateur Safari n’annonce alors plus la liste comme une liste aux lecteurs d’écran ; on peut ajouter `role="list"` au `<ul>` dans le HTML.',
        },
      ],
      quiz: [
        {
          question: 'Complète pour des puces carrées : `ul { list-style-type: ___; }`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`square`', correct: true },
            { label: '`carre`' },
            { label: '`box`' },
            { label: '`decimal`' },
          ],
        },
        {
          question: 'Quelle règle numérote une liste avec I, II, III ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`ol { list-style-type: upper-roman; }`', correct: true },
            { label: '`ol { list-style-type: roman; }`' },
            { label: '`ol { list-style-type: decimal; }`' },
          ],
        },
        {
          question:
            'Pourquoi les puces du menu sont-elles toujours là ? `.menu { list-style: no; }`',
          explanation: 'Relis l’exemple de la quatrième étape.',
          options: [
            { label: 'La valeur est `none`, pas `no`', correct: true },
            { label: 'Il faut un dièse devant `menu`' },
            { label: 'La propriété `list-style` n’existe pas' },
          ],
        },
        {
          question: 'Quelle est la puce par défaut d’une liste à puces ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`disc`, un rond plein', correct: true },
            { label: '`square`, un carré' },
            { label: '`circle`, un rond vide' },
          ],
        },
        {
          question: 'Que fait `list-style: none` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Il enlève les puces ou les numéros', correct: true },
            { label: 'Il supprime la liste' },
            { label: 'Il cache le texte de la liste' },
          ],
        },
      ],
    },

    // 17
    {
      slug: 'heritage-et-cascade',
      kind: 'lecon',
      title: 'Héritage et cascade',
      steps: [
        {
          type: 'explication',
          content:
            'L’**héritage** : certaines propriétés passent d’un élément à ceux qu’il contient. Si tu mets `color` ou `font-family` sur `body`, les paragraphes, les titres et les listes de la page en héritent.',
        },
        {
          type: 'exemple',
          content: 'Une seule règle pour le texte de toute la page :',
          code: `body {
  font-family: Arial, sans-serif;
  color: #333333;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Toutes les propriétés ne s’héritent pas. Le texte hérite (couleur, police, taille, interligne), mais pas les bordures ni les fonds : sinon chaque élément aurait sa propre bordure ! Les liens, eux, gardent leur couleur, car le navigateur leur en donne une.',
        },
        {
          type: 'explication',
          content:
            'La **cascade** : quand plusieurs règles donnent une valeur différente à la même propriété d’un même élément, le navigateur doit choisir. **À égalité de poids**, c’est la **dernière règle écrite** qui gagne. Le poids des sélecteurs (une classe contre une balise, par exemple) sera vu au niveau intermédiaire.',
        },
        {
          type: 'exemple',
          content:
            'Deux règles de même poids : les paragraphes seront rouge foncé, car la seconde est écrite après.',
          code: `p {
  color: navy;
}

p {
  color: darkred;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'explication',
          content:
            'Une règle écrite pour un élément gagne toujours sur l’héritage : même si `body` a `color: #333333`, une règle `h1 { color: darkred; }` met les titres en rouge foncé.',
        },
      ],
      quiz: [
        {
          question:
            'De quelle couleur seront les paragraphes ? `p { color: green; } p { color: navy; }`',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Bleu marine (`navy`)', correct: true },
            { label: 'Vert (`green`)' },
            { label: 'Un mélange des deux' },
          ],
        },
        {
          question: 'Quelle règle donne la même police à presque tout le texte de la page ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`body { font-family: Arial, sans-serif; }`', correct: true },
            { label: '`p { font-family: Arial, sans-serif; }`' },
            { label: '`title { font-family: Arial, sans-serif; }`' },
          ],
        },
        {
          question:
            'Avec `body { border: 1px solid black; }`, chaque paragraphe a-t-il aussi une bordure ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Non, les bordures ne s’héritent pas', correct: true },
            { label: 'Oui, chaque paragraphe a une bordure' },
            { label: 'Seulement le premier paragraphe' },
          ],
        },
        {
          question:
            'Avec `body { color: #333333; }` puis `h1 { color: darkred; }`, de quelle couleur est le titre `<h1>` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Rouge foncé', correct: true },
            { label: 'Gris foncé' },
            { label: 'Noir' },
          ],
        },
        {
          question: '« La dernière règle écrite gagne » : dans quel cas ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'À égalité de poids entre les règles', correct: true },
            { label: 'Toujours, quel que soit le sélecteur' },
            { label: 'Jamais' },
          ],
        },
        {
          question: 'Pourquoi les liens ne prennent-ils pas la couleur du texte de `body` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Le navigateur leur donne déjà une couleur', correct: true },
            { label: 'Les liens n’héritent jamais de rien' },
            { label: '`body` ne contient pas les liens' },
          ],
        },
      ],
    },

    // 18
    {
      slug: 'recapitulatif',
      kind: 'lecon',
      title: 'Récapitulatif : habiller une page',
      steps: [
        {
          type: 'explication',
          content:
            'Récapitulons ce niveau avec la feuille de style de la boutique « Pagnes Mama Grâce ».',
        },
        {
          type: 'exemple',
          content:
            'La police, les couleurs et l’interligne de toute la page, hérités par le texte :',
          code: `body {
  font-family: Arial, sans-serif;
  color: #333333;
  background-color: #fff8e7;
  line-height: 1.5;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content: 'Le titre principal :',
          code: `h1 {
  color: #8b1e3f;
  text-align: center;
  font-size: 2rem;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content: 'Les prix en gras, et l’image avec une bordure et des coins arrondis :',
          code: `.prix {
  font-weight: bold;
}

img {
  border: 2px solid #8b1e3f;
  border-radius: 8px;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content:
            'Les liens, et un repère visible au focus. Après ce QCM, l’exercice te demandera d’habiller la page de la boutique.',
          code: `a {
  color: #8b1e3f;
}

a:focus {
  background-color: #ffe4a8;
}`,
          codeLanguage: 'css',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour viser les éléments de classe `prix` : `___prix { font-weight: bold; }`',
          explanation: 'Revois la leçon « Classes et identifiants en CSS ».',
          options: [{ label: '`.`', correct: true }, { label: '`#`' }, { label: '`@`' }],
        },
        {
          question: 'Quelle règle centre le titre principal ?',
          explanation: 'Revois la leçon « Alignement et soulignement ».',
          options: [
            { label: '`h1 { text-align: center; }`', correct: true },
            { label: '`h1 { align: center; }`' },
            { label: '`h1 { text-decoration: center; }`' },
          ],
        },
        {
          question: 'Pourquoi la bordure n’apparaît-elle pas ? `img { border: 2px #8b1e3f; }`',
          explanation: 'Revois la leçon « Les bordures ».',
          options: [
            { label: 'Il manque le style du trait', correct: true },
            { label: 'Il manque `border-radius`' },
            { label: 'La couleur doit être un nom' },
          ],
        },
        {
          question:
            'De quelle couleur seront les paragraphes ? `p { color: navy; } p { color: green; }`',
          explanation: 'Revois la leçon « Héritage et cascade ».',
          options: [{ label: 'Vert (`green`)', correct: true }, { label: 'Bleu marine (`navy`)' }],
        },
        {
          question: 'Quelle unité respecte la taille de texte choisie par le visiteur ?',
          explanation: 'Revois la leçon « La taille du texte ».',
          options: [{ label: '`rem`', correct: true }, { label: '`px`' }, { label: '`cm`' }],
        },
        {
          question: 'Quelle pseudo-classe aide les personnes qui naviguent au clavier ?',
          explanation: 'Revois la leçon « Les états des liens ».',
          options: [
            { label: '`:focus`', correct: true },
            { label: '`:hover`' },
            { label: '`:visited`' },
          ],
        },
      ],
    },
  ],

  exercise: {
    title: 'Habiller la boutique',
    instructions: `Habille la page de la boutique « Pagnes Mama Grâce » avec ces valeurs :
- toute la page (\`body\`) : la police \`Arial, sans-serif\` et le fond \`#fff8e7\` ;
- le titre principal : la couleur \`#8b1e3f\`, centré ;
- les sous-titres \`h2\` : une taille de \`1.5rem\` ;
- les prix (classe \`prix\`) : en gras ;
- les éléments de liste : un interligne de \`1.5\` ;
- l’image : des coins arrondis de \`8px\` ;
- les liens : sans soulignement.`,
    language: 'css',
    previewHtml: `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <title>Pagnes Mama Grâce</title>
  </head>
  <body>
    <h1>Pagnes Mama Grâce</h1>
    <p>Des pagnes de <strong>qualité</strong> au marché de la Liberté, à Kinshasa.</p>
    <h2>Nos pagnes</h2>
    <ul>
      <li>Wax hollandais : <span class="prix">25 000 FC</span></li>
      <li>Super wax : <span class="prix">18 000 FC</span></li>
      <li>Pagne java : <span class="prix">12 000 FC</span></li>
    </ul>
    <img src="pagne.jpg" alt="Pagne wax jaune et bleu">
    <p><a href="contact.html">Nous contacter</a></p>
  </body>
</html>
`,
    starterCode: `/* Toute la page */
body {

}

/* Le titre principal */
h1 {

}

/* Les sous-titres */
h2 {

}

/* Les prix */
.prix {

}

/* Les éléments de liste */
li {

}

/* L’image */
img {

}

/* Les liens */
a {

}
`,
    checks: [
      {
        label: 'La police de toute la page est `Arial, sans-serif`',
        kind: 'css_property',
        selector: 'body',
        property: 'font-family',
        values: ['Arial, sans-serif', '"Arial", sans-serif', "'Arial', sans-serif"],
        hint: 'Revois la leçon « Les polices ».',
      },
      {
        label: 'Le fond de la page est `#fff8e7`',
        kind: 'css_property',
        selector: 'body',
        property: 'background-color',
        values: ['#fff8e7'],
        hint: 'Revois la leçon « La couleur de fond ».',
      },
      {
        label: 'Le titre principal est de couleur `#8b1e3f`',
        kind: 'css_property',
        selector: 'h1',
        property: 'color',
        values: ['#8b1e3f'],
        hint: 'Revois la leçon « Les couleurs ».',
      },
      {
        label: 'Le titre principal est centré',
        kind: 'css_property',
        selector: 'h1',
        property: 'text-align',
        values: ['center'],
        hint: 'Revois la leçon « Alignement et soulignement ».',
      },
      {
        label: 'Les sous-titres mesurent `1.5rem`',
        kind: 'css_property',
        selector: 'h2',
        property: 'font-size',
        values: ['1.5rem'],
        hint: 'Revois la leçon « La taille du texte » : en CSS, les décimales s’écrivent avec un point, jamais avec une virgule.',
      },
      {
        label: 'Les prix sont en gras',
        kind: 'css_property',
        selector: '.prix',
        property: 'font-weight',
        values: ['bold', '700'],
        hint: 'Revois la leçon « Gras et italique ».',
      },
      {
        label: 'Les éléments de liste ont un interligne de `1.5`',
        kind: 'css_property',
        selector: 'li',
        property: 'line-height',
        values: ['1.5'],
        hint: 'Revois la leçon « Interligne et espacement ».',
      },
      {
        label: 'L’image a des coins arrondis de `8px`',
        kind: 'css_property',
        selector: 'img',
        property: 'border-radius',
        values: ['8px'],
        hint: 'Revois la leçon « Les bordures ».',
      },
      {
        label: 'Les liens ne sont pas soulignés',
        kind: 'css_property',
        selector: 'a',
        property: 'text-decoration',
        values: ['none'],
        hint: 'Revois la leçon « Alignement et soulignement ».',
      },
    ],
    solution: `/* Toute la page */
body {
  font-family: Arial, sans-serif;
  background-color: #fff8e7;
}

/* Le titre principal */
h1 {
  color: #8b1e3f;
  text-align: center;
}

/* Les sous-titres */
h2 {
  font-size: 1.5rem;
}

/* Les prix */
.prix {
  font-weight: bold;
}

/* Les éléments de liste */
li {
  line-height: 1.5;
}

/* L’image */
img {
  border-radius: 8px;
}

/* Les liens */
a {
  text-decoration: none;
}
`,
  },
})
