import { defineLevel } from '#services/content/define'

/**
 * Cours JavaScript, niveau débutant : les bases de la programmation.
 * Fil rouge des exemples : la caisse d'un marché de Kinshasa.
 */
export default defineLevel({
  title: 'Les bases de la programmation',
  lessons: [
    // 1
    {
      slug: 'c-est-quoi-javascript',
      kind: 'intro',
      title: 'C’est quoi JavaScript ?',
      steps: [
        {
          type: 'explication',
          content:
            'HTML donne le contenu d’une page, CSS son apparence. **JavaScript** ajoute le **comportement** : réagir à un toucher, calculer un prix, vérifier un formulaire, afficher un message. C’est un vrai **langage de programmation**. Connaître les bases de HTML t’aidera dans ce cours.',
        },
        {
          type: 'explication',
          content:
            'Un **programme** est une suite d’**instructions** que l’ordinateur exécute en général **dans l’ordre**, de haut en bas. Chaque instruction est un petit ordre : « calcule ceci », « affiche cela ».',
        },
        {
          type: 'exemple',
          content:
            'Une instruction JavaScript : elle affiche le texte « Mbote ! » (« bonjour » en lingala) dans la **console**, une zone réservée aux développeurs. Une instruction se termine par un point-virgule `;` : JavaScript en ajoute parfois un tout seul, mais mieux vaut toujours l’écrire.',
          code: 'console.log("Mbote !");',
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'Dans une page web, le code JavaScript s’écrit souvent dans un fichier `.js`, relié à la page par la balise `<script>` :',
          code: '<script src="script.js"></script>',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'JavaScript tourne dans le **navigateur** du visiteur, sur son téléphone, sans rien installer. Il existe aussi ailleurs (sur des serveurs, par exemple), mais ce cours se concentre sur le navigateur. Attention : malgré leurs noms proches, JavaScript et Java sont deux langages différents.',
        },
      ],
      quiz: [
        {
          question: 'Quel rôle joue JavaScript dans une page web ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Le comportement : réagir, calculer, vérifier', correct: true },
            { label: 'L’apparence : couleurs et tailles' },
            { label: 'Le contenu et sa structure' },
          ],
        },
        {
          question: 'Que fait `console.log("Mbote !");` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Il affiche « Mbote ! » dans la console', correct: true },
            { label: 'Il affiche « Mbote ! » dans le titre de l’onglet' },
            { label: 'Il envoie un SMS' },
          ],
        },
        {
          question:
            'Complète pour relier le fichier JavaScript : `<script ___="script.js"></script>`',
          explanation: 'Relis l’exemple de la quatrième étape.',
          options: [
            { label: '`src`', correct: true },
            { label: '`href`' },
            { label: '`file`' },
            { label: '`link`' },
          ],
        },
        {
          question:
            'Dans quel ordre s’affichent les lettres ? `console.log("A"); console.log("B");`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: 'A, puis B', correct: true },
            { label: 'B, puis A' },
            { label: 'Les deux en même temps' },
          ],
        },
        {
          question: 'JavaScript et Java sont-ils le même langage ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Non, ce sont deux langages différents', correct: true },
            { label: 'Oui' },
            { label: 'Java est l’ancien nom de JavaScript' },
          ],
        },
      ],
    },

    // 2
    {
      slug: 'la-console-et-les-commentaires',
      kind: 'lecon',
      title: 'La console et les commentaires',
      steps: [
        {
          type: 'explication',
          content:
            'La **console** est une zone des outils de développement du navigateur (sur ordinateur : clic droit, « Inspecter », puis l’onglet « Console »). Les messages de `console.log` et les erreurs y apparaissent. Le visiteur ne la voit pas. Dans les exercices, ce que ton code affiche avec `console.log` peut être vérifié.',
        },
        {
          type: 'exemple',
          content:
            '`console.log` affiche du texte entre guillemets, un nombre, ou le résultat d’un calcul :',
          code: `console.log("Prix du pondu");
console.log(3000);
console.log(1500 + 1500);`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Un **texte** s’écrit entre guillemets : `"Prix"`. Un **nombre** s’écrit sans guillemets : `3000`. Attention : `"1500" + "1500"` colle les deux textes et donne `"15001500"`, alors que `1500 + 1500` donne `3000`.',
        },
        {
          type: 'exemple',
          content:
            'Un **commentaire** est ignoré par l’ordinateur. `//` commente jusqu’à la fin de la ligne ; `/* … */` peut tenir sur plusieurs lignes :',
          code: `// Prix en francs congolais
console.log(2500); // le prix du fufu
/* Un commentaire
   sur plusieurs lignes */`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Écris des commentaires qui expliquent **pourquoi** tu fais quelque chose, pas ce que le code dit déjà. Et, comme en HTML, ne mets jamais de mot de passe dans un commentaire : le code d’une page peut être lu par tous.',
        },
      ],
      quiz: [
        {
          question: 'Qu’affiche `console.log(1500 + 1500);` ?',
          explanation: 'Relis la deuxième et la troisième étape.',
          options: [
            { label: '`3000`', correct: true },
            { label: '`1500 + 1500`' },
            { label: '`15001500`' },
          ],
        },
        {
          question: 'Qu’affiche `console.log("1500" + "1500");` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`15001500`', correct: true },
            { label: '`3000`' },
            { label: 'Une erreur' },
          ],
        },
        {
          question:
            'Complète pour écrire un commentaire d’une ligne : `___ Prix en francs congolais`',
          explanation: 'Relis l’exemple de la quatrième étape.',
          options: [
            { label: '`//`', correct: true },
            { label: '`<!--`' },
            { label: '`#`' },
            { label: '`**`' },
          ],
        },
        {
          question:
            'Pourquoi cette ligne provoque-t-elle une erreur ? `console.log(Prix du pondu);`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Le texte doit être entre guillemets', correct: true },
            { label: 'Il manque `//` au début' },
            { label: '`console.log` s’écrit en majuscules' },
          ],
        },
        {
          question: 'Le visiteur voit-il les messages de `console.log` dans la page ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Non, ils apparaissent dans la console', correct: true },
            { label: 'Oui, en haut de la page' },
            { label: 'Oui, dans une petite fenêtre' },
          ],
        },
      ],
    },

    // 3
    {
      slug: 'les-variables',
      kind: 'lecon',
      title: 'Les variables',
      steps: [
        {
          type: 'explication',
          content:
            'Une **variable** est comme une boîte avec un **nom**, qui garde une **valeur** pour s’en servir plus tard : un prix, un nom, un score.',
        },
        {
          type: 'exemple',
          content:
            'On crée une variable avec `let`, son nom, le signe `=` et sa valeur. Ensuite, on l’utilise par son nom, sans guillemets. La console affiche `2500` :',
          code: `let prix = 2500;
console.log(prix);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'Une variable créée avec `let` peut **changer** de valeur. On ne réécrit pas `let` : on donne simplement la nouvelle valeur. Ici, la console affiche `3` :',
          code: `let score = 0;
score = 3;
console.log(score);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            '`const` crée une variable qui ne **change pas** (une constante) : lui donner une nouvelle valeur provoque une erreur. Règle simple : utilise `const` par défaut, et `let` seulement si la valeur doit changer.',
          code: 'const boutique = "Chez Maman Awa";',
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Le signe `=` ne veut pas dire « égal » comme en maths : il veut dire « **range** cette valeur dans la variable ». `score = score + 1` est donc correct : on prend l’ancien score, on ajoute 1, et on range le résultat.',
        },
        {
          type: 'explication',
          content:
            'Un nom de variable contient des lettres, des chiffres (pas au début), `_` ou `$`, sans espace ni tiret ; évite les accents. On l’écrit en **camelCase** : `prixTotal`, `nomDuClient`. Les majuscules comptent : `prix` et `Prix` sont deux variables différentes. Choisis des noms qui disent ce que contient la variable.',
        },
      ],
      quiz: [
        {
          question: 'Complète pour créer une variable qui pourra changer : `___ score = 0;`',
          explanation: 'Relis la troisième et la quatrième étape.',
          options: [
            { label: '`let`', correct: true },
            { label: '`const`' },
            { label: '`variable`' },
            { label: '`int`' },
          ],
        },
        {
          question: 'Qu’affiche ce code ? `let score = 2; score = score + 1; console.log(score);`',
          explanation: 'Relis la cinquième étape.',
          options: [{ label: '`3`', correct: true }, { label: '`2`' }, { label: '`score + 1`' }],
        },
        {
          question: 'Pourquoi ce code provoque-t-il une erreur ? `const prix = 2500; prix = 3000;`',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Une variable `const` ne peut pas changer de valeur', correct: true },
            { label: 'Le prix est trop grand' },
            { label: 'Il faut des guillemets autour de `3000`' },
          ],
        },
        {
          question: 'Quel nom de variable est bien écrit ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`prixTotal`', correct: true },
            { label: '`prix total`' },
            { label: '`2prix`' },
            { label: '`prix-total`' },
          ],
        },
        {
          question: 'Qu’affiche `const nom = "Awa"; console.log("nom");` ?',
          explanation: 'Relis la deuxième étape : comment utilise-t-on une variable ?',
          options: [{ label: '`nom`', correct: true }, { label: '`Awa`' }, { label: 'Une erreur' }],
        },
        {
          question: 'Que veut dire `=` dans `let prix = 2500;` ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: 'Ranger la valeur 2500 dans la variable `prix`', correct: true },
            { label: 'Vérifier si `prix` vaut 2500' },
            { label: 'Comparer deux nombres' },
          ],
        },
      ],
    },

    // 4
    {
      slug: 'les-nombres-et-les-calculs',
      kind: 'lecon',
      title: 'Les nombres et les calculs',
      steps: [
        {
          type: 'explication',
          content:
            'JavaScript calcule avec les opérateurs `+` (addition), `-` (soustraction), `*` (multiplication) et `/` (division). Les nombres à virgule s’écrivent avec un **point** : `2.5`.',
        },
        {
          type: 'exemple',
          content: 'Le prix de 3 boules de fufu ; la console affiche `4500` :',
          code: `const prixFufu = 1500;
const quantite = 3;
const total = prixFufu * quantite;
console.log(total);`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Comme en maths, `*` et `/` passent **avant** `+` et `-` : `2 + 3 * 4` vaut `14`, pas `20`. Les parenthèses changent l’ordre : `(2 + 3) * 4` vaut `20`.',
        },
        {
          type: 'explication',
          content:
            '`%` donne le **reste** d’une division : `10 % 3` vaut `1`, car 10 = 3 × 3 + 1. Pratique pour savoir si un nombre est pair : `n % 2` vaut alors `0`.',
        },
        {
          type: 'exemple',
          content:
            '`+=` ajoute à la valeur actuelle, `-=` retire : la caisse passe à 12 500 FC, puis à 11 500 FC. La console affiche `11500`.',
          code: `let caisse = 10000;
caisse += 2500;
caisse -= 1000;
console.log(caisse);`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Attention : les nombres à virgule ne sont pas toujours exacts. `0.1 + 0.2` donne `0.30000000000000004`. Pour de l’argent, on compte souvent en **nombres entiers** (en francs, sans centimes).',
        },
      ],
      quiz: [
        {
          question: 'Combien vaut `2 + 3 * 4` ?',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '`14`', correct: true }, { label: '`20`' }, { label: '`24`' }],
        },
        {
          question: 'Complète pour le prix de 5 pagnes à 25 000 FC : `const total = 25000 ___ 5;`',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`*`', correct: true },
            { label: '`x`' },
            { label: '`+`' },
            { label: '`/`' },
          ],
        },
        {
          question: 'Combien vaut `10 % 3` ?',
          explanation: 'Relis la quatrième étape.',
          options: [{ label: '`1`', correct: true }, { label: '`3`' }, { label: '`3.33`' }],
        },
        {
          question: 'Qu’affiche `let caisse = 5000; caisse += 1000; console.log(caisse);` ?',
          explanation: 'Relis la cinquième étape.',
          options: [{ label: '`6000`', correct: true }, { label: '`5000`' }, { label: '`1000`' }],
        },
        {
          question: 'Pourquoi `const prix = 2,5;` provoque-t-il une erreur ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Les nombres à virgule s’écrivent avec un point : `2.5`', correct: true },
            { label: 'Il faut des guillemets autour du nombre' },
            { label: '`const` interdit les nombres à virgule' },
          ],
        },
      ],
    },

    // 5
    {
      slug: 'le-texte',
      kind: 'lecon',
      title: 'Le texte',
      steps: [
        {
          type: 'explication',
          content:
            'Un texte s’appelle une **chaîne de caractères** (*string* en anglais). On l’écrit entre guillemets doubles `"…"`, entre guillemets simples `\'…\'`, ou entre accents graves. Les trois marchent ; choisis une écriture et garde-la.',
        },
        {
          type: 'exemple',
          content:
            'Le signe `+` **colle** des textes : c’est la **concaténation**. La console affiche « Bonjour Grâce ! ».',
          code: `const prenom = "Grâce";
const message = "Bonjour " + prenom + " !";
console.log(message);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'Entre accents graves, on peut glisser une valeur avec `${…}` : c’est un **gabarit** (*template literal*). La console affiche « Total : 4500 FC ».',
          code: 'const prix = 4500;\nconsole.log(`Total : ${prix} FC`);',
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Attention au mélange : `"Total : " + 2 + 3` donne `"Total : 23"`, car tout est collé de gauche à droite, comme du texte. Avec des parenthèses, `"Total : " + (2 + 3)` donne `"Total : 5"`.',
        },
        {
          type: 'explication',
          content:
            '`.length` donne le nombre de caractères d’un texte : `"Pondu".length` vaut `5`. Les espaces comptent aussi.',
        },
      ],
      quiz: [
        {
          question: 'Qu’affiche `console.log("Bon" + "jour");` ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`Bonjour`', correct: true },
            { label: '`Bon jour`' },
            { label: '`Bon + jour`' },
          ],
        },
        {
          question:
            'Complète pour coller le prénom au message : `const message = "Bonjour " ___ prenom;`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`+`', correct: true },
            { label: '`&`' },
            { label: '`.`' },
            { label: '`,`' },
          ],
        },
        {
          question: 'Que donne `"Total : " + 2 + 3` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`"Total : 23"`', correct: true },
            { label: '`"Total : 5"`' },
            { label: 'Une erreur' },
          ],
        },
        {
          question: 'Combien vaut `"Merveille".length` ?',
          explanation: 'Relis la dernière étape.',
          options: [{ label: '`9`', correct: true }, { label: '`8`' }, { label: '`1`' }],
        },
        {
          question: 'Dans un gabarit, comment glisse-t-on la valeur d’une variable ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Avec `${…}`', correct: true },
            { label: 'Avec `#{…}`' },
            { label: 'Avec `%…%`' },
          ],
        },
      ],
    },

    // 6
    {
      slug: 'vrai-ou-faux',
      kind: 'lecon',
      title: 'Vrai ou faux',
      steps: [
        {
          type: 'explication',
          content:
            'Un **booléen** n’a que deux valeurs : `true` (vrai) ou `false` (faux). Il répond à une question par oui ou par non.',
        },
        {
          type: 'exemple',
          content:
            'Une **comparaison** donne un booléen. Ici, la console affiche `false`, puis `true` :',
          code: `const age = 16;
console.log(age >= 18);
console.log(age < 18);`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Les opérateurs de comparaison : `<` (plus petit), `>` (plus grand), `<=` (plus petit ou égal), `>=` (plus grand ou égal), `===` (égal) et `!==` (différent).',
        },
        {
          type: 'explication',
          content:
            'Pour l’égalité, préfère **toujours** `===`, avec trois signes. `==` (deux signes) convertit les valeurs avant de comparer : `"5" == 5` donne `true`, alors que `"5" === 5` donne `false`, car un texte n’est pas un nombre. Et `=` (un seul signe) range une valeur : ce n’est pas une comparaison.',
        },
        {
          type: 'exemple',
          content: 'La comparaison de textes tient compte des majuscules : `true`, puis `false`.',
          code: `const commune = "Gombe";
console.log(commune === "Gombe");
console.log(commune === "gombe");`,
          codeLanguage: 'js',
        },
      ],
      quiz: [
        {
          question: 'Qu’affiche `console.log(10 > 3);` ?',
          explanation: 'Relis la deuxième étape.',
          options: [{ label: '`true`', correct: true }, { label: '`false`' }, { label: '`10`' }],
        },
        {
          question: 'Complète pour tester si `age` vaut au moins 18 : `age ___ 18`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`>=`', correct: true },
            { label: '`=>`' },
            { label: '`>`' },
            { label: '`=`' },
          ],
        },
        {
          question: 'Que donne `"5" === 5` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`false`', correct: true },
            { label: '`true`' },
            { label: 'Une erreur' },
          ],
        },
        {
          question:
            'Kevin écrit `console.log(score = 10);` pour vérifier si le score vaut 10. Quel est le problème ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label: '`=` range la valeur 10 au lieu de comparer : il faut `===`',
              correct: true,
            },
            { label: 'Il manque des guillemets autour de `10`' },
            { label: 'Il faut écrire `==`' },
          ],
        },
        {
          question: 'Combien de valeurs un booléen peut-il prendre ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Deux : `true` et `false`', correct: true },
            { label: 'Trois' },
            { label: 'Autant qu’on veut' },
          ],
        },
      ],
    },

    // 7
    {
      slug: 'les-conditions',
      kind: 'lecon',
      title: 'Les conditions',
      steps: [
        {
          type: 'explication',
          content:
            'Une **condition** permet au programme de **choisir** : faire une chose si une condition est vraie, et une autre sinon.',
        },
        {
          type: 'exemple',
          content:
            '`if` (si) : la condition s’écrit entre parenthèses, et le code entre accolades s’exécute seulement si elle vaut `true`.',
          code: `const total = 12000;
if (total >= 10000) {
  console.log("Livraison gratuite");
}`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            '`else` (sinon) : ce code s’exécute quand la condition vaut `false`. Ici, la console affiche « Tu pourras voter plus tard ».',
          code: `const age = 15;
if (age >= 18) {
  console.log("Tu peux voter");
} else {
  console.log("Tu pourras voter plus tard");
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Le code entre accolades s’appelle un **bloc**. On le décale de 2 espaces (l’**indentation**) pour voir d’un coup d’œil ce qui dépend de la condition.',
        },
        {
          type: 'explication',
          content:
            'Erreur fréquente : écrire `if (age = 18)` avec un seul `=`. Cela range 18 dans `age` au lieu de comparer. Pour comparer, c’est `===`.',
        },
      ],
      quiz: [
        {
          question:
            'Qu’affiche ce code ? `const total = 8000; if (total >= 10000) { console.log("Livraison gratuite"); } else { console.log("Livraison : 2000 FC"); }`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '« Livraison : 2000 FC »', correct: true },
            { label: '« Livraison gratuite »' },
            { label: 'Rien du tout' },
          ],
        },
        {
          question:
            'Complète : `if (note >= 10) { console.log("Admis"); } ___ { console.log("À revoir"); }`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`else`', correct: true },
            { label: '`if`' },
            { label: '`sinon`' },
            { label: '`or`' },
          ],
        },
        {
          question: 'Où est l’erreur dans `if (age === 18 { console.log("Majeur"); }` ?',
          explanation: 'Relis l’exemple de la deuxième étape.',
          options: [
            { label: 'Il manque la parenthèse fermante après `18`', correct: true },
            { label: 'Il faut `=` au lieu de `===`' },
            { label: 'Il manque un `else`' },
          ],
        },
        {
          question: 'Pourquoi décale-t-on le code placé entre les accolades ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Pour voir ce qui dépend de la condition', correct: true },
            { label: 'Parce que le navigateur l’exige' },
            { label: 'Pour que le code s’exécute plus vite' },
          ],
        },
        {
          question: 'Que fait `if (age = 18)` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Il range 18 dans `age` au lieu de comparer', correct: true },
            { label: 'Il compare `age` à 18' },
            { label: 'Il affiche 18' },
          ],
        },
      ],
    },

    // 8
    {
      slug: 'plusieurs-conditions',
      kind: 'lecon',
      title: 'Plusieurs conditions',
      steps: [
        {
          type: 'exemple',
          content:
            '`else if` enchaîne plusieurs conditions. Le programme prend **la première** qui est vraie, et ignore les suivantes. Ici, la console affiche « Bien ».',
          code: `const note = 14;
if (note >= 16) {
  console.log("Très bien");
} else if (note >= 12) {
  console.log("Bien");
} else {
  console.log("À revoir");
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'L’ordre compte : si tu testes `note >= 12` avant `note >= 16`, un 18 affichera « Bien », car c’est la première condition vraie qui gagne.',
        },
        {
          type: 'explication',
          content:
            '`&&` (et) : vrai seulement si **les deux** conditions sont vraies. `||` (ou) : vrai si **au moins une** est vraie. `!` (non) inverse : `!true` vaut `false`.',
        },
        {
          type: 'exemple',
          content: 'Pour entrer au stade, il faut être majeur **et** avoir un billet :',
          code: `const age = 20;
const aUnBillet = true;
if (age >= 18 && aUnBillet) {
  console.log("Entrée autorisée");
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'On peut grouper avec des parenthèses pour être clair : `(jour === "samedi" || jour === "dimanche") && meteo === "beau"`.',
        },
      ],
      quiz: [
        {
          question: 'Avec `const note = 18;`, qu’affiche le programme de la première étape ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: '« Très bien »', correct: true },
            { label: '« Bien »' },
            { label: '« Très bien », puis « Bien »' },
          ],
        },
        {
          question: 'Complète pour exiger les deux conditions : `if (age >= 18 ___ aUnBillet)`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`&&`', correct: true },
            { label: '`||`' },
            { label: '`and`' },
            { label: '`+`' },
          ],
        },
        {
          question: 'Que vaut `false || true` ?',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '`true`', correct: true }, { label: '`false`' }],
        },
        {
          question:
            'Avec ce code, un 18 affiche « Bien ». Pourquoi ? `if (note >= 12) { console.log("Bien"); } else if (note >= 16) { console.log("Très bien"); }`',
          explanation: 'Relis la deuxième étape.',
          options: [
            {
              label: 'La condition `note >= 12` est testée en premier, et elle est déjà vraie',
              correct: true,
            },
            { label: 'Il manque un `else`' },
            { label: 'Il faut `&&` entre les conditions' },
          ],
        },
        {
          question: 'Que vaut `!true` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`false`', correct: true },
            { label: '`true`' },
            { label: 'Une erreur' },
          ],
        },
      ],
    },

    // 9
    {
      slug: 'les-fonctions',
      kind: 'lecon',
      title: 'Les fonctions',
      steps: [
        {
          type: 'explication',
          content:
            'Une **fonction** est un morceau de code avec un **nom**, qu’on peut exécuter autant de fois qu’on veut. Elle évite de réécrire le même code.',
        },
        {
          type: 'exemple',
          content:
            'On **déclare** une fonction avec `function`, son nom, des parenthèses, puis son code entre accolades :',
          code: `function saluer() {
  console.log("Mbote ! Bienvenue au marché.");
}`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'Puis on l’**appelle** avec son nom suivi de parenthèses. Ici, le message s’affiche deux fois :',
          code: `saluer();
saluer();`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Déclarer une fonction ne l’exécute pas : il faut l’appeler. Et sans les parenthèses, `saluer` désigne la fonction elle-même, sans l’exécuter.',
        },
        {
          type: 'explication',
          content:
            'Le nom d’une fonction commence souvent par un **verbe** qui dit ce qu’elle fait : `calculerTotal`, `afficherPrix`, `saluer`. Comme pour les variables, on l’écrit en camelCase.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour déclarer une fonction : `___ afficherPrix() { console.log("2500 FC"); }`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`function`', correct: true },
            { label: '`func`' },
            { label: '`def`' },
            { label: '`let`' },
          ],
        },
        {
          question:
            'Le programme de Kevin ne contient que `function saluer() { console.log("Mbote"); }`, et rien ne s’affiche. Que manque-t-il ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'L’appel de la fonction : `saluer();`', correct: true },
            { label: 'Un `return`' },
            { label: 'Des guillemets autour de `saluer`' },
          ],
        },
        {
          question:
            'Combien de fois « Mbote » s’affiche-t-il ? `function saluer() { console.log("Mbote"); } saluer(); saluer(); saluer();`',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '3', correct: true }, { label: '1' }, { label: '0' }],
        },
        {
          question: 'Pourquoi rien ne s’affiche-t-il avec l’instruction `saluer;` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Sans parenthèses, la fonction n’est pas exécutée', correct: true },
            { label: 'Il faut des guillemets' },
            { label: 'Il manque le mot `function`' },
          ],
        },
        {
          question: 'Quel nom de fonction est le plus clair ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`calculerTotal`', correct: true },
            { label: '`truc`' },
            { label: '`f1`' },
          ],
        },
      ],
    },

    // 10
    {
      slug: 'parametres-et-return',
      kind: 'lecon',
      title: 'Paramètres et return',
      steps: [
        {
          type: 'explication',
          content:
            'Une fonction peut recevoir des **valeurs** pour travailler : ce sont ses **paramètres**. On les écrit entre les parenthèses de la déclaration, séparés par des virgules.',
        },
        {
          type: 'exemple',
          content:
            '`prix` et `quantite` sont les paramètres. `return` **renvoie** le résultat à l’endroit où la fonction a été appelée :',
          code: `function prixTotal(prix, quantite) {
  return prix * quantite;
}`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'À l’appel, on donne les valeurs (les **arguments**) dans le même ordre : `prix` vaut `1500` et `quantite` vaut `3`. La fonction renvoie `4500`, rangé dans `total`.',
          code: `const total = prixTotal(1500, 3);
console.log(total);`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            '`return` **arrête** la fonction : le code écrit après un `return` exécuté ne s’exécute pas. Une fonction sans `return` renvoie `undefined` (« non défini »).',
        },
        {
          type: 'explication',
          content:
            '**Afficher n’est pas renvoyer.** `console.log` montre une valeur dans la console, mais ne la donne pas au reste du programme. Pour réutiliser un résultat (le ranger, le comparer, calculer avec), la fonction doit le **renvoyer** avec `return`.',
        },
        {
          type: 'exemple',
          content:
            'Une fonction peut renvoyer un booléen. La console affiche `true`, puis `false`.',
          code: `function estMajeur(age) {
  return age >= 18;
}
console.log(estMajeur(20));
console.log(estMajeur(15));`,
          codeLanguage: 'js',
        },
      ],
      quiz: [
        {
          question: 'Avec la fonction de la deuxième étape, que renvoie `prixTotal(2000, 4)` ?',
          explanation: 'Relis la deuxième et la troisième étape.',
          options: [{ label: '`8000`', correct: true }, { label: '`2000`' }, { label: '`6000`' }],
        },
        {
          question:
            'Complète pour que la fonction renvoie le double : `function doubler(n) { ___ n * 2; }`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`return`', correct: true },
            { label: '`console.log`' },
            { label: '`give`' },
            { label: '`=`' },
          ],
        },
        {
          question:
            'Pourquoi `total` vaut-il `undefined` ? `function prixTotal(prix, quantite) { console.log(prix * quantite); } const total = prixTotal(1500, 3);`',
          explanation: 'Relis la quatrième et la cinquième étape.',
          options: [
            {
              label: 'La fonction affiche le résultat, mais ne le renvoie pas : il manque `return`',
              correct: true,
            },
            { label: 'Il manque un paramètre' },
            { label: '`const` est interdit ici' },
          ],
        },
        {
          question:
            'Qu’affiche ce code ? `function test() { return 1; console.log("après"); } console.log(test());`',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`1`', correct: true },
            { label: '`après`, puis `1`' },
            { label: '`1`, puis `après`' },
          ],
        },
        {
          question:
            'Avec `function soustraire(a, b) { return a - b; }`, que renvoie `soustraire(3, 10)` ?',
          explanation: 'Relis la troisième étape : dans quel ordre les arguments sont-ils reçus ?',
          options: [{ label: '`-7`', correct: true }, { label: '`7`' }, { label: '`13`' }],
        },
        {
          question: 'Que renvoie une fonction qui n’a pas de `return` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`undefined`', correct: true },
            { label: '`0`' },
            { label: 'Une erreur' },
          ],
        },
      ],
    },

    // 11
    {
      slug: 'la-portee-des-variables',
      kind: 'lecon',
      title: 'La portée des variables',
      steps: [
        {
          type: 'explication',
          content:
            'Une variable n’existe pas partout. Sa **portée** est la zone du code où on peut l’utiliser. Avec `let` et `const`, c’est le **bloc** (les accolades) où elle est créée.',
        },
        {
          type: 'exemple',
          content:
            '`remise` est créée **dans** la fonction : dehors, elle n’existe pas. La première ligne affiche `2500`, la seconde provoque une erreur `ReferenceError`.',
          code: `function calculer() {
  const remise = 500;
  return 3000 - remise;
}
console.log(calculer());
console.log(remise);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'À l’inverse, une variable créée **en dehors** de toute fonction est visible dans les fonctions. La console affiche `16`.',
          code: `const tva = 16;
function afficherTva() {
  console.log(tva);
}
afficherTva();`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Les paramètres aussi n’existent que dans leur fonction. Deux fonctions peuvent donc avoir chacune un paramètre `prix`, sans se gêner.',
        },
        {
          type: 'explication',
          content:
            'Conseil : crée chaque variable au plus près de l’endroit où tu t’en sers, et donne des valeurs en paramètres plutôt que de dépendre de variables extérieures. Ton code sera plus facile à comprendre et à vérifier.',
        },
      ],
      quiz: [
        {
          question: 'Que se passe-t-il ? `function f() { const x = 5; } f(); console.log(x);`',
          explanation: 'Relis la deuxième étape.',
          options: [
            {
              label: 'Une erreur : `x` n’existe pas en dehors de la fonction',
              correct: true,
            },
            { label: 'La console affiche `5`' },
            { label: 'La console affiche `undefined`' },
          ],
        },
        {
          question:
            'Qu’affiche ce code ? `const ville = "Kinshasa"; function afficher() { console.log(ville); } afficher();`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`Kinshasa`', correct: true },
            { label: 'Une erreur' },
            { label: '`ville`' },
          ],
        },
        {
          question:
            'Que se passe-t-il avec `if (true) { let message = "ok"; } console.log(message);` ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Une erreur : `message` n’existe que dans le bloc', correct: true },
            { label: 'La console affiche `ok`' },
            { label: 'La console affiche `undefined`' },
          ],
        },
        {
          question: 'Deux fonctions peuvent-elles avoir chacune un paramètre nommé `prix` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Oui, chacun n’existe que dans sa fonction', correct: true },
            { label: 'Non, jamais' },
            { label: 'Seulement avec `const`' },
          ],
        },
        {
          question: 'Que conseille la leçon ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label:
                'Donner des valeurs en paramètres plutôt que dépendre de variables extérieures',
              correct: true,
            },
            { label: 'Créer toutes les variables au début du fichier' },
            { label: 'N’utiliser que des variables extérieures' },
          ],
        },
      ],
    },

    // 12
    {
      slug: 'les-tableaux',
      kind: 'lecon',
      title: 'Les tableaux',
      steps: [
        {
          type: 'explication',
          content:
            'Un **tableau** (*array* en anglais) range plusieurs valeurs dans une seule variable, dans un ordre précis. On l’écrit entre crochets `[ ]`, avec les valeurs séparées par des virgules.',
        },
        {
          type: 'exemple',
          content: 'Les plats du restaurant de Maman Awa :',
          code: 'const plats = ["fufu", "pondu", "liboke"];',
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Chaque valeur a une **position**, appelée **index**, qui commence à **0**. `plats[0]` vaut `"fufu"`, `plats[1]` vaut `"pondu"` et `plats[2]` vaut `"liboke"`.',
        },
        {
          type: 'exemple',
          content:
            '`length` donne le nombre d’éléments : ici `3`. Le dernier élément est donc à l’index `length - 1` : la console affiche ensuite `liboke`.',
          code: `console.log(plats.length);
console.log(plats[plats.length - 1]);`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Lire un index qui n’existe pas ne provoque pas d’erreur : `plats[10]` vaut `undefined`. Un tableau peut contenir des nombres, des textes, ou un mélange : `[1500, 2500, 800]`.',
        },
      ],
      quiz: [
        {
          question: 'Avec `const plats = ["fufu", "pondu", "liboke"];`, que vaut `plats[1]` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`"pondu"`', correct: true },
            { label: '`"fufu"`' },
            { label: '`"liboke"`' },
          ],
        },
        {
          question: 'Complète pour lire le premier élément : `plats[___]`',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '`0`', correct: true }, { label: '`1`' }, { label: '`premier`' }],
        },
        {
          question: 'Que vaut `["a", "b", "c", "d"].length` ?',
          explanation: 'Relis la quatrième étape.',
          options: [{ label: '`4`', correct: true }, { label: '`3`' }, { label: '`5`' }],
        },
        {
          question: 'Pour ce tableau de 3 éléments, que vaut `plats[10]` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`undefined`', correct: true },
            { label: 'Une erreur' },
            { label: '`"liboke"`' },
          ],
        },
        {
          question: 'Quel code crée un tableau de trois prix ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`const prix = [1500, 2500, 800];`', correct: true },
            { label: '`const prix = (1500, 2500, 800);`' },
            { label: '`const prix = 1500 2500 800;`' },
          ],
        },
      ],
    },

    // 13
    {
      slug: 'modifier-un-tableau',
      kind: 'lecon',
      title: 'Modifier un tableau',
      steps: [
        {
          type: 'exemple',
          content:
            '`push` ajoute un élément **à la fin** du tableau. Le panier contient maintenant `"tomates"` et `"oignons"`.',
          code: `const panier = ["tomates"];
panier.push("oignons");`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            '`pop` retire le **dernier** élément du tableau, et le renvoie : la console affiche `oignons`.',
          code: `const dernier = panier.pop();
console.log(dernier);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'On remplace un élément en donnant une nouvelle valeur à son index : le deuxième prix devient `3000`.',
          code: `const prix = [1500, 2500, 800];
prix[1] = 3000;`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Surprise : un tableau rangé dans une variable `const` peut quand même changer de **contenu**. `const` interdit seulement de mettre un **autre** tableau dans la variable : `prix = [0]` provoquerait une erreur.',
        },
        {
          type: 'explication',
          content:
            '`push` et `pop` modifient le tableau lui-même. `includes` vérifie si une valeur est présente : `panier.includes("tomates")` vaut `true` ou `false`.',
        },
      ],
      quiz: [
        {
          question: 'Complète pour ajouter « piment » à la fin du panier : `panier.___("piment");`',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`push`', correct: true },
            { label: '`pop`' },
            { label: '`add`' },
            { label: '`plus`' },
          ],
        },
        {
          question: 'Qu’affiche ce code ? `const notes = [12, 15, 9]; console.log(notes.pop());`',
          explanation: 'Relis la deuxième étape.',
          options: [{ label: '`9`', correct: true }, { label: '`12`' }, { label: '`15`' }],
        },
        {
          question: 'Après `const prix = [1500, 2500]; prix[0] = 1000;`, que contient `prix` ?',
          explanation: 'Relis la troisième et la quatrième étape.',
          options: [
            { label: '`[1000, 2500]`', correct: true },
            { label: '`[1500, 1000]`' },
            { label: 'Rien : c’est une erreur' },
          ],
        },
        {
          question:
            'Pourquoi ce code provoque-t-il une erreur ? `const panier = ["riz"]; panier = ["sel"];`',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label: 'On ne peut pas mettre un autre tableau dans une variable `const`',
              correct: true,
            },
            { label: 'Il faut utiliser `push`' },
            { label: 'Les guillemets sont faux' },
          ],
        },
        {
          question: 'Que vaut `["riz", "sel"].includes("sucre")` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`false`', correct: true },
            { label: '`true`' },
            { label: '`undefined`' },
          ],
        },
      ],
    },

    // 14
    {
      slug: 'la-boucle-for',
      kind: 'lecon',
      title: 'La boucle for',
      steps: [
        {
          type: 'explication',
          content:
            'Une **boucle** répète du code plusieurs fois, sans le réécrire. La boucle `for` utilise un **compteur**.',
        },
        {
          type: 'exemple',
          content: 'La console affiche « Tour 1 », « Tour 2 », puis « Tour 3 » :',
          code: `for (let i = 1; i <= 3; i++) {
  console.log("Tour " + i);
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Les trois parties, séparées par des points-virgules : le **départ** (`let i = 1`), la **condition** pour continuer (`i <= 3`), et le **pas** après chaque tour (`i++`, qui ajoute 1 à `i`). Quand la condition devient fausse, la boucle s’arrête.',
        },
        {
          type: 'exemple',
          content:
            'Parcourir un tableau : `i` va de `0` à `length - 1`. On additionne chaque prix dans `total` : la console affiche `4800`.',
          code: `const prix = [1500, 2500, 800];
let total = 0;
for (let i = 0; i < prix.length; i++) {
  total += prix[i];
}
console.log(total);`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Attention à la condition : `i <= prix.length` ferait un tour de trop, et `prix[3]` vaudrait `undefined`. Avec un tableau, on écrit `i < prix.length`.',
        },
      ],
      quiz: [
        {
          question:
            'Combien de fois « Mbote » s’affiche-t-il ? `for (let i = 0; i < 4; i++) { console.log("Mbote"); }`',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '4', correct: true }, { label: '3' }, { label: '5' }],
        },
        {
          question:
            'Complète pour ajouter 1 au compteur à chaque tour : `for (let i = 0; i < 5; ___)`',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '`i++`', correct: true }, { label: '`i + 1`' }, { label: '`i = 1`' }],
        },
        {
          question:
            'Qu’affiche ce code ? `let total = 0; for (let i = 1; i <= 3; i++) { total += i; } console.log(total);`',
          explanation: 'Relis la quatrième étape.',
          options: [{ label: '`6`', correct: true }, { label: '`3`' }, { label: '`4`' }],
        },
        {
          question:
            'Pourquoi le dernier tour affiche-t-il `undefined` ? `for (let i = 0; i <= prix.length; i++) { console.log(prix[i]); }`',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'La condition `<=` fait un tour de trop : il faut `<`', correct: true },
            { label: 'Le départ doit être `1`' },
            { label: 'Il manque un `return`' },
          ],
        },
        {
          question: 'Que fait `i++` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Il ajoute 1 à `i`', correct: true },
            { label: 'Il double `i`' },
            { label: 'Il remet `i` à zéro' },
          ],
        },
      ],
    },

    // 15
    {
      slug: 'for-of-et-while',
      kind: 'lecon',
      title: 'Les boucles for…of et while',
      steps: [
        {
          type: 'exemple',
          content:
            '`for…of` parcourt directement les **valeurs** d’un tableau, sans compteur. C’est plus simple quand l’index ne sert pas :',
          code: `const plats = ["fufu", "pondu", "liboke"];
for (const plat of plats) {
  console.log(plat);
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'À chaque tour, `plat` prend la valeur suivante du tableau. On peut utiliser `const`, car une nouvelle variable est créée à chaque tour.',
        },
        {
          type: 'exemple',
          content:
            '`while` (tant que) répète le bloc **tant que** la condition est vraie. Patient met 3000 FC de côté chaque semaine : la console affiche `4`, le nombre de semaines pour atteindre 10 000 FC.',
          code: `let epargne = 0;
let semaines = 0;
while (epargne < 10000) {
  epargne += 3000;
  semaines++;
}
console.log(semaines);`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Danger : si la condition ne devient jamais fausse, la boucle ne s’arrête jamais (une **boucle infinie**), et la page se bloque. Vérifie que quelque chose change à chaque tour. Dans les exercices de Yekola, un programme bloqué est arrêté au bout d’une seconde.',
        },
        {
          type: 'explication',
          content:
            'Quelle boucle choisir ? `for…of` pour parcourir un tableau ; `for` quand tu as besoin du compteur ; `while` quand tu ne sais pas à l’avance combien de tours il faudra.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour parcourir les plats : `for (const plat ___ plats) { console.log(plat); }`',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`of`', correct: true },
            { label: '`in`' },
            { label: '`from`' },
            { label: '`,`' },
          ],
        },
        {
          question: 'Qu’affiche ce code ? `let n = 0; while (n < 3) { n++; } console.log(n);`',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '`3`', correct: true }, { label: '`2`' }, { label: '`4`' }],
        },
        {
          question:
            'Pourquoi ce programme ne s’arrête-t-il jamais ? `let i = 0; while (i < 5) { console.log(i); }`',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`i` ne change jamais : la condition reste vraie', correct: true },
            { label: 'Il manque le mot `for`' },
            { label: '`console.log` bloque la boucle' },
          ],
        },
        {
          question: 'Combien de tours fait la boucle `for (const x of [5, 8, 2, 7]) { … }` ?',
          explanation: 'Relis la deuxième étape.',
          options: [{ label: '4', correct: true }, { label: '3' }, { label: '22' }],
        },
        {
          question:
            'Pour additionner tous les prix d’un tableau sans utiliser l’index, quelle boucle choisir ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`for…of`', correct: true },
            { label: '`while`' },
            { label: 'Aucune boucle' },
          ],
        },
      ],
    },

    // 16
    {
      slug: 'lire-un-message-d-erreur',
      kind: 'lecon',
      title: 'Lire un message d’erreur',
      steps: [
        {
          type: 'explication',
          content:
            'Une erreur n’est pas un échec : c’est une **indication**. Le message donne le **type** d’erreur, une explication (en anglais) et souvent la **ligne** où elle se trouve.',
        },
        {
          type: 'exemple',
          content:
            '`ReferenceError: prixTotl is not defined` : tu utilises un nom qui n’existe pas. C’est souvent une faute de frappe, ou une variable créée dans un autre bloc.',
          code: 'console.log(prixTotl);',
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            '`TypeError: prix.push is not a function` : tu fais une opération impossible sur cette valeur. `push` existe pour les tableaux, pas pour les nombres.',
          code: `const prix = 2500;
prix.push(100);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            '`SyntaxError` : le code est mal écrit (parenthèse, accolade ou guillemet oublié). Rien ne s’exécute tant que cette erreur n’est pas corrigée.',
          code: `if (total > 1000 {
  console.log("ok");
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'La méthode : lis le **type** d’erreur, va à la **ligne** indiquée, et regarde aussi la ligne **juste avant** (un oubli se remarque souvent une ligne plus loin). Corrige une erreur à la fois, puis relance.',
        },
      ],
      quiz: [
        {
          question: 'Quel type d’erreur provoque `console.log(totl);`, si `totl` n’existe pas ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`ReferenceError`', correct: true },
            { label: '`SyntaxError`' },
            { label: '`TypeError`' },
          ],
        },
        {
          question: 'Où est l’erreur de syntaxe dans `const prix = [1500, 2500;` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Il manque le crochet fermant `]`', correct: true },
            { label: 'Il faut `let` au lieu de `const`' },
            { label: 'Il faut des guillemets autour des nombres' },
          ],
        },
        {
          question: 'Quel type d’erreur donne `const age = 20; age.push(1);` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`TypeError`', correct: true },
            { label: '`ReferenceError`' },
            { label: '`SyntaxError`' },
          ],
        },
        {
          question: 'Avec une `SyntaxError`, le reste du programme s’exécute-t-il ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Non, rien ne s’exécute tant qu’elle n’est pas corrigée', correct: true },
            { label: 'Oui, tout sauf la ligne fautive' },
            { label: 'Oui, normalement' },
          ],
        },
        {
          question:
            'Le message indique la ligne 8, mais tu n’y vois rien de faux. Où regarder aussi ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'La ligne juste avant', correct: true },
            { label: 'La dernière ligne du fichier' },
            { label: 'La première ligne du fichier' },
          ],
        },
      ],
    },

    // 17
    {
      slug: 'ma-premiere-interaction',
      kind: 'lecon',
      title: 'Ma première interaction',
      steps: [
        {
          type: 'explication',
          content:
            'Jusqu’ici, ton code affichait dans la console. Voyons comment JavaScript agit sur la **page** : un bouton qui change un texte. Lis simplement ce code ; tu l’écriras toi-même au niveau difficile.',
        },
        {
          type: 'exemple',
          content:
            'Le HTML : un paragraphe et un bouton, chacun avec un `id`. Le script est relié en bas de la page.',
          code: `<p id="message">Bienvenue au marché !</p>
<button id="bouton" type="button">Voir la promo</button>
<script src="script.js"></script>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content:
            '`document` représente la page. `querySelector` y trouve un élément grâce à un sélecteur, comme en CSS : `#bouton` vise l’élément qui a `id="bouton"`.',
          code: `const bouton = document.querySelector("#bouton");
const message = document.querySelector("#message");`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            '`addEventListener` dit : « quand on clique sur le bouton, appelle la fonction `afficherPromo` ». La fonction remplace le texte du paragraphe grâce à `textContent`.',
          code: `function afficherPromo() {
  message.textContent = "-20 % sur les pagnes ce samedi !";
}
bouton.addEventListener("click", afficherPromo);`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Remarque bien : on donne `afficherPromo` **sans parenthèses** à `addEventListener`. On ne l’appelle pas tout de suite : c’est le navigateur qui l’appellera, à chaque clic. Sur un téléphone, toucher le bouton compte comme un clic.',
        },
      ],
      quiz: [
        {
          question:
            'Dans l’exemple de la leçon, que se passe-t-il quand on touche le bouton « Voir la promo » ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label: 'Le texte du paragraphe devient « -20 % sur les pagnes ce samedi ! »',
              correct: true,
            },
            { label: 'Le bouton disparaît' },
            { label: 'Un message s’affiche seulement dans la console' },
          ],
        },
        {
          question:
            'Complète pour trouver le paragraphe `<p id="message">` : `document.querySelector("___")`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`#message`', correct: true },
            { label: '`.message`' },
            { label: '`message`' },
            { label: '`<p>`' },
          ],
        },
        {
          question:
            'Kevin écrit `bouton.addEventListener("click", afficherPromo());`. La promo s’affiche tout de suite, sans clic. Pourquoi ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label:
                'Avec les parenthèses, la fonction est appelée tout de suite, au lieu d’attendre le clic',
              correct: true,
            },
            { label: 'Il manque `#` devant `click`' },
            { label: '`click` doit s’écrire en majuscules' },
          ],
        },
        {
          question:
            'Complète pour changer le texte du paragraphe : `message.___ = "Fermé le dimanche";`',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`textContent`', correct: true },
            { label: '`value`' },
            { label: '`text`' },
            { label: '`content`' },
          ],
        },
        {
          question: 'Que représente `document` en JavaScript ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'La page web', correct: true },
            { label: 'Le fichier JavaScript' },
            { label: 'La console' },
          ],
        },
      ],
    },

    // 18
    {
      slug: 'recapitulatif',
      kind: 'lecon',
      title: 'Récapitulatif : la caisse du marché',
      steps: [
        {
          type: 'explication',
          content:
            'Récapitulons le niveau avec un petit programme de caisse. Garde aussi les bonnes habitudes : des noms clairs en camelCase, une instruction par ligne, des blocs bien décalés, et des commentaires qui expliquent le « pourquoi ».',
        },
        {
          type: 'exemple',
          content: 'Des variables, dont un tableau de prix :',
          code: `// Les prix du jour, en francs congolais
const prix = [1500, 2500, 800];
const boutique = "Chez Maman Awa";`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content: 'Une fonction avec un paramètre, une boucle et un `return` :',
          code: `function totalPanier(liste) {
  let total = 0;
  for (const p of liste) {
    total += p;
  }
  return total;
}`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'Une condition dans une fonction : la livraison est gratuite à partir de 10 000 FC.',
          code: `function livraison(total) {
  if (total >= 10000) {
    return 0;
  }
  return 2000;
}`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'On appelle la fonction, puis on affiche le résultat avec un gabarit : « Chez Maman Awa : 4800 FC ». Après ce QCM, l’exercice te demandera d’écrire ta propre caisse.',
          code: 'const total = totalPanier(prix);\nconsole.log(`${boutique} : ${total} FC`);',
          codeLanguage: 'js',
        },
      ],
      quiz: [
        {
          question: 'Avec la fonction de la quatrième étape, que renvoie `livraison(12000)` ?',
          explanation: 'Revois la leçon « Les conditions ».',
          options: [{ label: '`0`', correct: true }, { label: '`2000`' }, { label: '`12000`' }],
        },
        {
          question:
            'Complète pour renvoyer le résultat : `function totalPanier(liste) { let total = 0; … ___ total; }`',
          explanation: 'Revois la leçon « Paramètres et return ».',
          options: [
            { label: '`return`', correct: true },
            { label: '`console.log`' },
            { label: '`const`' },
          ],
        },
        {
          question: 'Que vaut `[1500, 2500, 800][2]` ?',
          explanation: 'Revois la leçon « Les tableaux ».',
          options: [
            { label: '`800`', correct: true },
            { label: '`2500`' },
            { label: '`undefined`' },
          ],
        },
        {
          question: 'Pourquoi `const total = 0; total += 500;` provoque-t-il une erreur ?',
          explanation: 'Revois la leçon « Les variables ».',
          options: [
            {
              label: 'On ne peut pas changer une variable `const` : il faut `let`',
              correct: true,
            },
            { label: '`+=` n’existe pas' },
            { label: 'Il manque un point-virgule' },
          ],
        },
        {
          question: 'Quelle boucle parcourt le plus simplement les valeurs d’un tableau ?',
          explanation: 'Revois la leçon « Les boucles for…of et while ».',
          options: [{ label: '`for…of`', correct: true }, { label: '`while`' }, { label: '`if`' }],
        },
        {
          question: 'Quel nom de variable suit les bonnes habitudes ?',
          explanation: 'Revois la leçon « Les variables ».',
          options: [
            { label: '`totalPanier`', correct: true },
            { label: '`TP`' },
            { label: '`total panier`' },
          ],
        },
      ],
    },
  ],

  exercise: {
    title: 'La caisse du marché',
    instructions: `Écris le programme de caisse du marché :
- \`prixTotal(prix, quantite)\` renvoie le prix multiplié par la quantité ;
- \`appliquerRemise(total)\` renvoie le total avec 10 % de remise **à partir de** 10 000 FC, et le total sans changement en dessous ;
- \`totalPanier(prix)\` renvoie la somme des prix d’un tableau, avec une boucle (et \`0\` pour un tableau vide) ;
- la variable \`boutique\` vaut \`"Chez Maman Awa"\` ;
- le programme affiche exactement \`Total : 4000 FC\`, le total du panier \`[1000, 2500, 500]\`. N’affiche rien d’autre que « Total : 4000 FC » : pas d’autre \`console.log\`, même pour tester.`,
    language: 'js',
    starterCode: `// 1. Le prix d’un article multiplié par la quantité
function prixTotal(prix, quantite) {

}

// 2. La remise de 10 % à partir de 10 000 FC
function appliquerRemise(total) {

}

// 3. La somme des prix d’un tableau
function totalPanier(prix) {

}

// 4. Le nom de la boutique


// 5. Afficher le total du panier [1000, 2500, 500]

`,
    checks: [
      {
        label: '`prixTotal(500, 3)` renvoie `1500`',
        kind: 'js_function_returns',
        function: 'prixTotal',
        args: [500, 3],
        expected: 1500,
        hint: 'Revois la leçon « Paramètres et return » : la fonction doit renvoyer le résultat.',
      },
      {
        label: '`prixTotal(2000, 0)` renvoie `0`',
        kind: 'js_function_returns',
        function: 'prixTotal',
        args: [2000, 0],
        expected: 0,
      },
      {
        label: 'Sous 10 000 FC, `appliquerRemise(5000)` renvoie `5000`',
        kind: 'js_function_returns',
        function: 'appliquerRemise',
        args: [5000],
        expected: 5000,
        hint: 'Revois la leçon « Les conditions » : que renvoyer quand la remise ne s’applique pas ?',
      },
      {
        label: 'À 10 000 FC tout juste, la remise s’applique',
        kind: 'js_function_returns',
        function: 'appliquerRemise',
        args: [10000],
        expected: 9000,
        hint: 'Revois la leçon « Vrai ou faux » : « à partir de » inclut 10 000.',
      },
      {
        label: '`appliquerRemise(20000)` renvoie `18000`',
        kind: 'js_function_returns',
        function: 'appliquerRemise',
        args: [20000],
        expected: 18000,
      },
      {
        label: '`totalPanier([1000, 2500, 500])` renvoie `4000`',
        kind: 'js_function_returns',
        function: 'totalPanier',
        args: [[1000, 2500, 500]],
        expected: 4000,
        hint: 'Revois la leçon « La boucle for » : additionne chaque prix dans une variable.',
      },
      {
        label: 'Pour un panier vide, `totalPanier([])` renvoie `0`',
        kind: 'js_function_returns',
        function: 'totalPanier',
        args: [[]],
        expected: 0,
        hint: 'Quelle valeur de départ donner au total avant la boucle ?',
      },
      {
        label: 'La variable `boutique` vaut « Chez Maman Awa »',
        kind: 'js_variable_equals',
        variable: 'boutique',
        expected: 'Chez Maman Awa',
        hint: 'Revois la leçon « Les variables ».',
      },
      {
        label: 'Le programme affiche exactement « Total : 4000 FC »',
        kind: 'js_console_output',
        lines: ['Total : 4000 FC'],
        hint: 'Le programme ne doit afficher que « Total : 4000 FC » : retire tout autre `console.log`, et vérifie les espaces. Revois la leçon « Le texte ».',
      },
    ],
    solution: `// 1. Le prix d’un article multiplié par la quantité
function prixTotal(prix, quantite) {
  return prix * quantite;
}

// 2. La remise de 10 % à partir de 10 000 FC
function appliquerRemise(total) {
  if (total >= 10000) {
    return total - (total * 10) / 100;
  }
  return total;
}

// 3. La somme des prix d’un tableau
function totalPanier(prix) {
  let total = 0;
  for (const p of prix) {
    total += p;
  }
  return total;
}

// 4. Le nom de la boutique
const boutique = "Chez Maman Awa";

// 5. Afficher le total du panier [1000, 2500, 500]
console.log("Total : " + totalPanier([1000, 2500, 500]) + " FC");
`,
  },
})
