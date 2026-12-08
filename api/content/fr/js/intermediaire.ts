import { defineLevel } from '#services/content/define'
import type { JsonValue } from '#types/content'

/**
 * Cours JavaScript, niveau intermédiaire : organiser ses données.
 * Fil rouge des exemples : le championnat de football du quartier.
 */

/** Les équipes de l'exercice (code de départ, vérifications et solution). */
const EQUIPES: JsonValue = [
  { nom: 'FC Matonge', victoires: 4, nuls: 1, defaites: 1 },
  { nom: 'AS Lemba', victoires: 2, nuls: 3, defaites: 1 },
  { nom: 'Kalamu Sport', victoires: 5, nuls: 0, defaites: 1 },
  { nom: 'US Ngiri', victoires: 1, nuls: 1, defaites: 4 },
]

const EQUIPES_LECON = `const equipes = [
  { nom: "FC Matonge", victoires: 4 },
  { nom: "AS Lemba", victoires: 2 },
  { nom: "Kalamu Sport", victoires: 5 },
];`

const EQUIPES_CODE = `const equipes = [
  { nom: "FC Matonge", victoires: 4, nuls: 1, defaites: 1 },
  { nom: "AS Lemba", victoires: 2, nuls: 3, defaites: 1 },
  { nom: "Kalamu Sport", victoires: 5, nuls: 0, defaites: 1 },
  { nom: "US Ngiri", victoires: 1, nuls: 1, defaites: 4 },
];`

export default defineLevel({
  title: 'Organiser ses données',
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
            'Révisons l’essentiel du niveau débutant avant d’organiser des données plus riches : variables, conditions, fonctions, tableaux et boucles.',
        },
        {
          type: 'exemple',
          content: 'Une fonction avec deux paramètres, une condition et des `return` :',
          code: `function resultat(butsPour, butsContre) {
  if (butsPour > butsContre) {
    return "victoire";
  }
  return "pas de victoire";
}`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content: 'Un tableau, une boucle `for…of` et un total : la console affiche `5`.',
          code: `const buts = [2, 0, 3];
let total = 0;
for (const b of buts) {
  total += b;
}
console.log(total);`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Dans ce niveau, tu vas ranger des données dans des **objets**, chercher, transformer, filtrer et trier des listes, écrire des fonctions plus courtes, et gérer les erreurs.',
        },
      ],
      quiz: [
        {
          question: 'Avec la fonction de la deuxième étape, que renvoie `resultat(1, 1)` ?',
          explanation: 'Revois la leçon « Les conditions » du niveau débutant.',
          options: [
            { label: '`"pas de victoire"`', correct: true },
            { label: '`"victoire"`' },
            { label: '`undefined`' },
          ],
        },
        {
          question: 'Complète la boucle : `for (const b ___ buts) { total += b; }`',
          explanation: 'Revois la leçon « Les boucles for…of et while ».',
          options: [{ label: '`of`', correct: true }, { label: '`in`' }, { label: '`from`' }],
        },
        {
          question: 'Pourquoi `const score = 0; score = 1;` provoque-t-il une erreur ?',
          explanation: 'Revois la leçon « Les variables ».',
          options: [
            { label: 'Une variable `const` ne peut pas changer de valeur', correct: true },
            { label: 'Il manque un point-virgule' },
            { label: '`score` est un mot interdit' },
          ],
        },
        {
          question: 'Que vaut `[2, 0, 3].length` ?',
          explanation: 'Revois la leçon « Les tableaux ».',
          options: [{ label: '`3`', correct: true }, { label: '`2`' }, { label: '`5`' }],
        },
        {
          question: 'Que renvoie `afficher()` avec `function afficher() { console.log(5); }` ?',
          explanation: 'Revois la leçon « Paramètres et return ».',
          options: [
            { label: '`undefined`', correct: true },
            { label: '`5`' },
            { label: 'Une erreur' },
          ],
        },
      ],
    },

    // 2
    {
      slug: 'les-objets',
      kind: 'lecon',
      title: 'Les objets',
      steps: [
        {
          type: 'explication',
          content:
            'Un **objet** regroupe plusieurs informations sur une même chose, chacune avec un **nom**. On l’écrit entre accolades : des paires `nom: valeur`, séparées par des virgules.',
        },
        {
          type: 'exemple',
          content:
            'Une équipe et ses résultats. `nom`, `victoires` et `nuls` sont les **propriétés** de l’objet :',
          code: `const equipe = {
  nom: "FC Matonge",
  victoires: 4,
  nuls: 1,
};`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'On lit une propriété avec un point, `equipe.nom`, ou avec des crochets et son nom entre guillemets, `equipe["victoires"]`. La console affiche « FC Matonge », puis `4`.',
          code: `console.log(equipe.nom);
console.log(equipe["victoires"]);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'On modifie une propriété en lui donnant une nouvelle valeur, et on en ajoute une de la même façon. Comme un tableau, un objet rangé dans une variable `const` peut changer de contenu.',
          code: `equipe.victoires = 5;
equipe.ville = "Kinshasa";`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Les crochets servent quand le nom de la propriété est dans une variable : avec `const champ = "nuls";`, `equipe[champ]` lit la propriété `nuls`. Lire une propriété qui n’existe pas donne `undefined`.',
        },
        {
          type: 'explication',
          content:
            'Une propriété peut contenir n’importe quelle valeur : un nombre, un texte, un booléen, un tableau, et même un autre objet. Par exemple, `equipe.joueurs = ["Kevin", "Patient"]`.',
        },
      ],
      quiz: [
        {
          question:
            'Avec `const equipe = { nom: "AS Lemba", victoires: 2 };`, que vaut `equipe.victoires` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`2`', correct: true },
            { label: '`"victoires"`' },
            { label: '`undefined`' },
          ],
        },
        {
          question: 'Complète pour lire le nom de l’équipe : `equipe___nom`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`.`', correct: true },
            { label: '`,`' },
            { label: '`:`' },
            { label: '`#`' },
          ],
        },
        {
          question:
            'Pourquoi cet objet est-il mal écrit ? `const joueur = { nom = "Kevin", age = 17 };`',
          explanation: 'Relis la première étape.',
          options: [
            {
              label: 'Dans un objet, on écrit `nom: valeur`, avec deux-points',
              correct: true,
            },
            { label: 'Il faut des crochets à la place des accolades' },
            { label: 'Il faut `let` au lieu de `const`' },
          ],
        },
        {
          question: 'Que vaut `equipe.entraineur` si l’objet n’a pas cette propriété ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: '`undefined`', correct: true },
            { label: 'Une erreur' },
            { label: '`""`' },
          ],
        },
        {
          question:
            'Avec `const champ = "nuls"; const equipe = { nuls: 3 };`, que vaut `equipe[champ]` ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: '`3`', correct: true },
            { label: '`undefined`' },
            { label: '`"nuls"`' },
          ],
        },
        {
          question: 'Quel code ajoute la ville à l’équipe ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`equipe.ville = "Kinshasa";`', correct: true },
            { label: '`equipe.push("Kinshasa");`' },
            { label: '`equipe = "Kinshasa";`' },
          ],
        },
      ],
    },

    // 3
    {
      slug: 'les-tableaux-d-objets',
      kind: 'lecon',
      title: 'Les tableaux d’objets',
      steps: [
        {
          type: 'explication',
          content:
            'On range souvent plusieurs objets dans un tableau : les équipes d’un championnat, les produits d’une boutique, les élèves d’une classe.',
        },
        {
          type: 'exemple',
          content: 'Les équipes du championnat du quartier :',
          code: `const equipes = [
  { nom: "FC Matonge", victoires: 4 },
  { nom: "AS Lemba", victoires: 2 },
  { nom: "Kalamu Sport", victoires: 5 },
];`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            '`equipes[0]` est le premier objet, et `equipes[0].nom` vaut `"FC Matonge"`. On choisit d’abord la position dans le tableau, puis la propriété dans l’objet.',
        },
        {
          type: 'exemple',
          content:
            'On parcourt les objets avec `for…of`. La console affiche « FC Matonge : 4 », « AS Lemba : 2 », puis « Kalamu Sport : 5 ».',
          code: `for (const equipe of equipes) {
  console.log(equipe.nom + " : " + equipe.victoires);
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Garde la même forme pour tous les objets d’un tableau : les mêmes propriétés, avec les mêmes noms. Le code qui les parcourt reste simple.',
        },
      ],
      quiz: [
        {
          question: 'Avec le tableau de la deuxième étape, que vaut `equipes[1].nom` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`"AS Lemba"`', correct: true },
            { label: '`"FC Matonge"`' },
            { label: '`undefined`' },
          ],
        },
        {
          question:
            'Complète pour lire les victoires de la troisième équipe : `equipes[___].victoires`',
          explanation: 'Relis la troisième étape, et souviens-toi d’où commencent les index.',
          options: [
            { label: '`2`', correct: true },
            { label: '`3`' },
            { label: '`"Kalamu Sport"`' },
          ],
        },
        {
          question:
            'Avec le même tableau, qu’affiche `let total = 0; for (const e of equipes) { total += e.victoires; } console.log(total);` ?',
          explanation: 'Relis la quatrième étape.',
          options: [{ label: '`11`', correct: true }, { label: '`3`' }, { label: '`5`' }],
        },
        {
          question: 'Pourquoi `equipes.nom` vaut-il `undefined` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            {
              label:
                '`equipes` est un tableau : il faut d’abord choisir une équipe, comme `equipes[0].nom`',
              correct: true,
            },
            { label: 'Il faut des crochets autour de `nom`' },
            { label: 'Il manque une boucle `for`' },
          ],
        },
        {
          question: 'Pourquoi garder la même forme pour tous les objets d’un tableau ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Le code qui les parcourt reste simple', correct: true },
            { label: 'C’est obligatoire en JavaScript' },
            { label: 'Le tableau prend moins de place' },
          ],
        },
      ],
    },

    // 4
    {
      slug: 'les-methodes-du-texte',
      kind: 'lecon',
      title: 'Les méthodes du texte',
      steps: [
        {
          type: 'explication',
          content:
            'Un texte a des **méthodes** : des fonctions qu’on appelle avec un point. Elles ne modifient pas le texte d’origine : elles renvoient un nouveau résultat (un texte, un booléen ou un tableau).',
        },
        {
          type: 'exemple',
          content:
            '`trim` retire les espaces au début et à la fin ; `toUpperCase` met en majuscules (`toLowerCase`, en minuscules). On peut les enchaîner. La console affiche « fc matonge », puis « FC MATONGE ».',
          code: `const nom = "  fc matonge ";
console.log(nom.trim());
console.log(nom.trim().toUpperCase());`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            '`includes` vérifie si un morceau est présent (ici `true`). `slice(debut, fin)` découpe du caractère `debut` jusqu’au caractère `fin`, **non compris** : ici « Kalamu ».',
          code: `const phrase = "Kalamu Sport gagne";
console.log(phrase.includes("Sport"));
console.log(phrase.slice(0, 6));`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            '`split` coupe un texte en tableau, à chaque séparateur : ici `["FC", "Matonge"]`.',
          code: 'const mots = "FC Matonge".split(" ");',
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Les positions commencent à 0, comme dans les tableaux : `"Pondu"[0]` vaut `"P"`. Et les méthodes tiennent compte des majuscules : `"Gombe".includes("gombe")` vaut `false`.',
        },
      ],
      quiz: [
        {
          question: 'Que donne `"  Lemba ".trim()` ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`"Lemba"`', correct: true },
            { label: '`"  Lemba "`' },
            { label: '`"LEMBA"`' },
          ],
        },
        {
          question: 'Complète pour mettre le texte en majuscules : `"kevin".___()`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`toUpperCase`', correct: true },
            { label: '`upper`' },
            { label: '`toUpper`' },
            { label: '`capitalize`' },
          ],
        },
        {
          question: 'Que donne `"Bandalungwa".slice(0, 5)` ?',
          explanation: 'Relis la troisième étape : le caractère de fin est-il compris ?',
          options: [
            { label: '`"Banda"`', correct: true },
            { label: '`"Bandal"`' },
            { label: '`"andal"`' },
          ],
        },
        {
          question: 'Que donne `"a-b-c".split("-")` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`["a", "b", "c"]`', correct: true },
            { label: '`"abc"`' },
            { label: '`["a-b-c"]`' },
          ],
        },
        {
          question: 'Pourquoi `"Gombe".includes("gombe")` vaut-il `false` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Les majuscules comptent', correct: true },
            { label: '`includes` n’existe pas pour le texte' },
            { label: 'Il faut des crochets' },
          ],
        },
      ],
    },

    // 5
    {
      slug: 'chercher-dans-un-tableau',
      kind: 'lecon',
      title: 'Chercher dans un tableau',
      steps: [
        {
          type: 'explication',
          content:
            'Pour savoir si une valeur est dans un tableau, `includes` répond `true` ou `false`. `indexOf` donne sa **position**, ou `-1` si elle n’y est pas.',
        },
        {
          type: 'exemple',
          content: 'La console affiche `1`, puis `-1` :',
          code: `const communes = ["Gombe", "Lemba", "Matete"];
console.log(communes.indexOf("Lemba"));
console.log(communes.indexOf("Kalamu"));`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Pour chercher un **objet** selon une condition, on utilise `find`. On lui donne une **fonction de test** : `find` l’appelle sur chaque élément, et renvoie le **premier** pour lequel elle renvoie `true`.',
        },
        {
          type: 'exemple',
          content:
            'Avec les équipes du championnat, on donne la fonction `estLemba` **sans parenthèses**, comme avec `addEventListener`. La console affiche `2`.',
          code: `const equipes = [{ nom: "FC Matonge", victoires: 4 }, { nom: "AS Lemba", victoires: 2 }];
function estLemba(equipe) {
  return equipe.nom === "AS Lemba";
}
const trouvee = equipes.find(estLemba);
console.log(trouvee.victoires);`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Si aucun élément ne convient, `find` renvoie `undefined`. Pense à le vérifier avant de lire une propriété : `undefined.victoires` provoquerait une `TypeError`.',
        },
      ],
      quiz: [
        {
          question: 'Que donne `["a", "b", "c"].indexOf("c")` ?',
          explanation: 'Relis la première étape, et souviens-toi d’où commencent les index.',
          options: [{ label: '`2`', correct: true }, { label: '`3`' }, { label: '`-1`' }],
        },
        {
          question: 'Que donne `["a", "b"].indexOf("z")` ?',
          explanation: 'Relis la première étape.',
          options: [{ label: '`-1`', correct: true }, { label: '`0`' }, { label: '`undefined`' }],
        },
        {
          question:
            'Complète pour trouver la première équipe qui a plus de 4 victoires : `equipes.___(aPlusDe4Victoires)`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`find`', correct: true },
            { label: '`indexOf`' },
            { label: '`includes`' },
            { label: '`search`' },
          ],
        },
        {
          question: 'Pourquoi `equipes.find(estLemba())` ne fonctionne-t-il pas ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label:
                'Avec les parenthèses, `estLemba` est appelée tout de suite, au lieu d’être donnée à `find`',
              correct: true,
            },
            { label: 'Il faut utiliser `indexOf`' },
            { label: 'Il manque un `return` après `find`' },
          ],
        },
        {
          question: 'Que renvoie `find` si aucun élément ne convient ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`undefined`', correct: true },
            { label: '`-1`' },
            { label: '`false`' },
          ],
        },
      ],
    },

    // 6
    {
      slug: 'transformer-un-tableau',
      kind: 'lecon',
      title: 'Transformer un tableau',
      steps: [
        {
          type: 'explication',
          content:
            '`map` crée un **nouveau tableau** en transformant chaque élément avec une fonction. Le tableau d’origine ne change pas.',
        },
        {
          type: 'exemple',
          content:
            'Chaque prix augmente de 500 FC : `nouveauxPrix` vaut `[1500, 3000, 1300]`, et `prix` ne change pas.',
          code: `const prix = [1000, 2500, 800];
function avecLivraison(p) {
  return p + 500;
}
const nouveauxPrix = prix.map(avecLivraison);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'Transformer des objets : on garde seulement les noms des équipes, `["FC Matonge", "AS Lemba", "Kalamu Sport"]`.',
          code: `${EQUIPES_LECON}
function nomDe(equipe) {
  return equipe.nom;
}
const noms = equipes.map(nomDe);`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Le nouveau tableau a **toujours le même nombre d’éléments** que l’original. La fonction donnée à `map` doit **renvoyer** la nouvelle valeur : sans `return`, chaque élément devient `undefined`.',
        },
        {
          type: 'explication',
          content:
            '`map` sert à **transformer**. Pour seulement parcourir et afficher, une boucle `for…of` suffit.',
        },
      ],
      quiz: [
        {
          question:
            'Avec `function doubler(n) { return n * 2; }`, que donne `[1, 2, 3].map(doubler)` ?',
          explanation: 'Relis la première étape et l’exemple de la deuxième.',
          options: [
            { label: '`[2, 4, 6]`', correct: true },
            { label: '`[1, 2, 3]`' },
            { label: '`12`' },
          ],
        },
        {
          question:
            'Pourquoi le résultat est-il `[undefined, undefined]` ? `function majuscule(t) { t.toUpperCase(); } ["a", "b"].map(majuscule);`',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'La fonction ne renvoie rien : il manque `return`', correct: true },
            { label: '`map` ne marche pas avec du texte' },
            { label: 'Il faut utiliser `find`' },
          ],
        },
        {
          question: 'Complète pour récupérer les noms : `const noms = equipes.___(nomDe);`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`map`', correct: true },
            { label: '`find`' },
            { label: '`push`' },
            { label: '`indexOf`' },
          ],
        },
        {
          question: 'Combien d’éléments a le tableau renvoyé par `map` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Autant que le tableau d’origine', correct: true },
            { label: 'Toujours un seul' },
            { label: 'Moins que le tableau d’origine' },
          ],
        },
        {
          question: '`map` modifie-t-il le tableau d’origine ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Non, il crée un nouveau tableau', correct: true },
            { label: 'Oui, il le remplace' },
            { label: 'Oui, il le vide' },
          ],
        },
      ],
    },

    // 7
    {
      slug: 'filtrer-un-tableau',
      kind: 'lecon',
      title: 'Filtrer un tableau',
      steps: [
        {
          type: 'explication',
          content:
            '`filter` crée un **nouveau tableau** qui garde seulement les éléments qui passent un **test**. Comme pour `find`, on lui donne une fonction qui renvoie `true` (garder) ou `false` (écarter).',
        },
        {
          type: 'exemple',
          content:
            'On garde les notes d’au moins 10 : `reussies` vaut `[12, 15, 18]`. Le tableau `notes` ne change pas.',
          code: `const notes = [12, 7, 15, 9, 18];
function estReussie(note) {
  return note >= 10;
}
const reussies = notes.filter(estReussie);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'Avec des objets : on garde les équipes qui ont au moins 4 victoires, ici FC Matonge et Kalamu Sport.',
          code: `${EQUIPES_LECON}
function estQualifiee(equipe) {
  return equipe.victoires >= 4;
}
const qualifiees = equipes.filter(estQualifiee);`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            '`filter` renvoie **toujours un tableau**, même s’il ne garde qu’un élément, ou aucun : dans ce cas, un tableau vide `[]`. `find`, lui, renvoie **un seul** élément (le premier trouvé), ou `undefined`.',
        },
        {
          type: 'exemple',
          content:
            'On peut enchaîner : `filter` garde les bonnes équipes, puis `map` récupère leurs noms avec `nomDe`, une fonction qui renvoie le nom d’une équipe. Résultat : `["FC Matonge", "Kalamu Sport"]`.',
          code: `function nomDe(equipe) { return equipe.nom; }
const nomsQualifies = equipes.filter(estQualifiee).map(nomDe);`,
          codeLanguage: 'js',
        },
      ],
      quiz: [
        {
          question:
            'Avec `function estGrand(n) { return n > 5; }`, que donne `[3, 8, 1, 10].filter(estGrand)` ?',
          explanation: 'Relis la première étape et l’exemple de la deuxième.',
          options: [{ label: '`[8, 10]`', correct: true }, { label: '`[3, 1]`' }, { label: '`8`' }],
        },
        {
          question: 'Complète pour garder les équipes sans défaite : `equipes.___(sansDefaite)`',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`filter`', correct: true },
            { label: '`map`' },
            { label: '`find`' },
            { label: '`push`' },
          ],
        },
        {
          question: 'Avec la même fonction `estGrand`, que donne `[1, 2, 3].filter(estGrand)` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`[]`', correct: true },
            { label: '`undefined`' },
            { label: '`false`' },
          ],
        },
        {
          question:
            'Le tableau filtré de Grâce est toujours vide : `function estChere(p) { p > 5000; }` puis `prix.filter(estChere)`. Pourquoi ?',
          explanation: 'Relis la première étape : que doit faire la fonction de test ?',
          options: [
            { label: 'La fonction de test ne renvoie rien : il manque `return`', correct: true },
            { label: 'Il faut utiliser `map`' },
            { label: 'Il faut `>=` au lieu de `>`' },
          ],
        },
        {
          question: 'Quelle différence y a-t-il entre `filter` et `find` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label:
                '`filter` renvoie un tableau de tous les éléments qui passent le test ; `find`, seulement le premier',
              correct: true,
            },
            { label: 'Aucune différence' },
            { label: '`find` renvoie toujours un tableau' },
          ],
        },
        {
          question:
            'Avec `estReussie` de la deuxième étape, que vaut `[12, 7, 15].filter(estReussie).length` ?',
          explanation: 'Relis la deuxième étape.',
          options: [{ label: '`2`', correct: true }, { label: '`3`' }, { label: '`1`' }],
        },
      ],
    },

    // 8
    {
      slug: 'trier-un-tableau',
      kind: 'lecon',
      title: 'Trier un tableau',
      steps: [
        {
          type: 'explication',
          content:
            '`sort` trie un tableau. Attention : il **modifie le tableau d’origine**, et, par défaut, il trie les valeurs comme du **texte**.',
        },
        {
          type: 'exemple',
          content:
            'Le piège : triés comme du texte, les nombres qui commencent par « 1 » passent avant « 9 ». Le résultat est `[10, 100, 9]` !',
          code: `const nombres = [10, 9, 100];
nombres.sort();`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'Pour trier des nombres, on donne une **fonction de comparaison**. Si elle renvoie un nombre négatif, `a` passe avant `b` ; s’il est positif, `b` passe avant `a`. `a - b` trie du plus petit au plus grand : `[9, 10, 100]`.',
          code: `function croissant(a, b) {
  return a - b;
}
nombres.sort(croissant);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            '`b - a` trie du plus grand au plus petit. `equipes.slice()` fait d’abord une **copie** du tableau, pour ne pas modifier l’original.',
          code: `${EQUIPES_LECON}
function parVictoires(a, b) {
  return b.victoires - a.victoires;
}
const classement = equipes.slice().sort(parVictoires);`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Pour des textes, le tri par défaut suit le code des caractères : les majuscules passent avant les minuscules, et les lettres accentuées après les autres. Pour un vrai ordre alphabétique en français, utilise `a.localeCompare(b)` dans la fonction de comparaison.',
        },
      ],
      quiz: [
        {
          question: 'Que donne `[25, 3, 100].sort()` ?',
          explanation: 'Relis la première et la deuxième étape.',
          options: [
            { label: '`[100, 25, 3]`', correct: true },
            { label: '`[3, 25, 100]`' },
            { label: '`[100, 3, 25]`' },
          ],
        },
        {
          question:
            'Complète pour trier du plus petit au plus grand : `prix.sort(function (a, b) { return ___; })`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`a - b`', correct: true },
            { label: '`b - a`' },
            { label: '`a + b`' },
          ],
        },
        {
          question:
            'Avec les équipes et le tri de la quatrième étape, quelle équipe est en premier dans `classement` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Kalamu Sport', correct: true },
            { label: 'AS Lemba' },
            { label: 'FC Matonge' },
          ],
        },
        {
          question:
            'Après `const classement = equipes.sort(parVictoires);`, Kevin remarque que `equipes` a aussi changé d’ordre. Pourquoi ?',
          explanation: 'Relis la première et la quatrième étape.',
          options: [
            {
              label: '`sort` modifie le tableau d’origine : il fallait trier une copie',
              correct: true,
            },
            { label: '`const` ne protège rien' },
            { label: 'Il fallait utiliser `map`' },
          ],
        },
        {
          question:
            'Pour trier des noms en français dans l’ordre alphabétique, qu’utiliser dans la fonction de comparaison ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`a.localeCompare(b)`', correct: true },
            { label: '`a - b`' },
            { label: 'Rien : `sort()` suffit' },
          ],
        },
      ],
    },

    // 9
    {
      slug: 'calculer-un-total',
      kind: 'lecon',
      title: 'Calculer un total',
      steps: [
        {
          type: 'explication',
          content:
            'Pour calculer un total, un maximum ou une moyenne, la boucle avec un **accumulateur** reste la méthode la plus claire : une variable qui garde le résultat en cours.',
        },
        {
          type: 'exemple',
          content: 'Les exemples de cette leçon utilisent ces équipes :',
          code: EQUIPES_LECON,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'L’accumulateur part de `0`, et chaque tour ajoute les victoires d’une équipe : la console affiche `11`.',
          code: `let totalVictoires = 0;
for (const equipe of equipes) {
  totalVictoires += equipe.victoires;
}
console.log(totalVictoires);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'Pour le maximum, l’accumulateur garde la meilleure équipe vue jusqu’ici. À la fin, `meilleure` est Kalamu Sport.',
          code: `let meilleure = equipes[0];
for (const equipe of equipes) {
  if (equipe.victoires > meilleure.victoires) {
    meilleure = equipe;
  }
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'La moyenne : le total divisé par le nombre d’éléments, `totalVictoires / equipes.length`. Attention au tableau vide : `0 / 0` donne `NaN` (« pas un nombre »). Vérifie la longueur avant de diviser.',
        },
        {
          type: 'explication',
          content:
            '`Math.max(4, 2, 5)` donne directement le plus grand de plusieurs nombres (ici `5`). Mais pour retrouver l’**objet** (l’équipe elle-même), la boucle reste nécessaire.',
        },
      ],
      quiz: [
        {
          question:
            'Qu’affiche `let s = 0; for (const n of [4, 1, 5]) { s += n; } console.log(s);` ?',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '`10`', correct: true }, { label: '`5`' }, { label: '`3`' }],
        },
        {
          question: 'Complète le départ de l’accumulateur pour un total : `let total = ___;`',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '`0`', correct: true }, { label: '`""`' }, { label: '`[]`' }],
        },
        {
          question:
            'Pourquoi la moyenne donne-t-elle `NaN` ? `const notes = []; let total = 0; console.log(total / notes.length);`',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: 'Le tableau est vide : on divise 0 par 0', correct: true },
            { label: 'Il manque `Math.max`' },
            { label: 'Le total doit commencer à 1' },
          ],
        },
        {
          question: 'Que donne `Math.max(3, 9, 2)` ?',
          explanation: 'Relis la dernière étape.',
          options: [{ label: '`9`', correct: true }, { label: '`3`' }, { label: '`[9]`' }],
        },
        {
          question: 'Pourquoi garder une boucle pour trouver la meilleure équipe ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label: 'Pour retrouver l’objet entier, pas seulement le nombre de victoires',
              correct: true,
            },
            { label: '`Math.max` est interdit' },
            { label: 'Une boucle est toujours plus rapide' },
          ],
        },
      ],
    },

    // 10
    {
      slug: 'les-fonctions-flechees',
      kind: 'lecon',
      title: 'Les fonctions fléchées',
      steps: [
        {
          type: 'explication',
          content:
            'Une **fonction fléchée** est une écriture plus courte d’une fonction. On l’utilise beaucoup avec `map`, `filter` et `find`.',
        },
        {
          type: 'exemple',
          content: 'Ces deux fonctions font la même chose :',
          code: `// Écriture classique
function doubler(n) {
  return n * 2;
}
// Fonction fléchée
const doublerVite = (n) => n * 2;`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'La flèche `=>` sépare les paramètres du résultat. Quand le corps est une seule expression, sans accolades, sa valeur est **renvoyée automatiquement** : pas besoin d’écrire `return`.',
        },
        {
          type: 'exemple',
          content:
            'Avec `filter`, la fonction de test s’écrit directement à l’intérieur : `reussies` vaut `[12, 15]`.',
          code: `const notes = [12, 7, 15];
const reussies = notes.filter((note) => note >= 10);`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Avec des accolades, il faut écrire `return` : `(n) => { return n * 2; }`. Sans `return`, la fonction renvoie `undefined`. C’est l’erreur la plus fréquente avec les fonctions fléchées.',
        },
        {
          type: 'explication',
          content:
            'Avec un seul paramètre, les parenthèses sont facultatives : `n => n * 2`. Sans paramètre, ou avec plusieurs, elles sont obligatoires : `() => "Mbote"`, `(a, b) => a + b`.',
        },
      ],
      quiz: [
        {
          question: 'Que donne `[1, 2, 3].map((n) => n + 10)` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`[11, 12, 13]`', correct: true },
            { label: '`[1, 2, 3]`' },
            { label: '`36`' },
          ],
        },
        {
          question: 'Complète la fonction fléchée : `const ajouterTva = (prix) ___ prix * 1.16;`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`=>`', correct: true },
            { label: '`->`' },
            { label: '`>=`' },
            { label: '`=`' },
          ],
        },
        {
          question:
            'Pourquoi `[1, 2].map((n) => { n * 2; })` donne-t-il `[undefined, undefined]` ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: 'Avec des accolades, il faut écrire `return`', correct: true },
            { label: 'Il faut retirer les parenthèses autour de `n`' },
            { label: '`map` n’accepte pas les fonctions fléchées' },
          ],
        },
        {
          question: 'Quel code garde les prix supérieurs à 5000 ?',
          explanation: 'Relis la quatrième et la cinquième étape.',
          options: [
            { label: '`prix.filter((p) => p > 5000)`', correct: true },
            { label: '`prix.filter((p) => { p > 5000; })`' },
            { label: '`prix.filter(p > 5000)`' },
          ],
        },
        {
          question: 'Quand les parenthèses autour des paramètres sont-elles obligatoires ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Quand il n’y a aucun paramètre, ou plusieurs', correct: true },
            { label: 'Toujours' },
            { label: 'Jamais' },
          ],
        },
      ],
    },

    // 11
    {
      slug: 'les-nombres-en-pratique',
      kind: 'lecon',
      title: 'Les nombres en pratique',
      steps: [
        {
          type: 'exemple',
          content:
            '`Math.round` arrondit au plus proche (`3`) ; un demi, comme `2.5`, va vers le haut. `Math.floor` arrondit vers le bas (`2`) et `Math.ceil` vers le haut (`3`).',
          code: `console.log(Math.round(2.6));
console.log(Math.floor(2.6));
console.log(Math.ceil(2.1));`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            '`toFixed(2)` garde 2 chiffres après la virgule et renvoie un **texte** : « 13.46 ». Pratique pour afficher, pas pour calculer.',
          code: `const moyenne = 13.4567;
console.log(moyenne.toFixed(2));`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Ce qu’un visiteur tape dans un formulaire est toujours du **texte**. `Number("2500")` le transforme en nombre `2500`. Sans cela, `"2500" + 500` donne `"2500500"`.',
        },
        {
          type: 'explication',
          content:
            'Si la conversion échoue, on obtient `NaN` (*Not a Number*, « pas un nombre ») : `Number("abc")` vaut `NaN`. Pour le vérifier, on utilise `Number.isNaN(valeur)`, car `NaN === NaN` vaut `false` !',
        },
        {
          type: 'explication',
          content:
            '`parseInt("25 ans")` lit le nombre entier au **début** du texte (`25`) et ignore la suite, alors que `Number("25 ans")` donne `NaN`. Choisis selon ce dont tu as besoin.',
        },
      ],
      quiz: [
        {
          question: 'Que donne `Math.floor(7.9)` ?',
          explanation: 'Relis la première étape.',
          options: [{ label: '`7`', correct: true }, { label: '`8`' }, { label: '`7.9`' }],
        },
        {
          question: 'Complète pour transformer le texte `"3000"` en nombre : `___("3000")`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`Number`', correct: true },
            { label: '`Math.round`' },
            { label: '`toFixed`' },
            { label: '`String`' },
          ],
        },
        {
          question: 'Que donne `"2500" + 500` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`"2500500"`', correct: true },
            { label: '`3000`' },
            { label: '`NaN`' },
          ],
        },
        {
          question: 'Pourquoi `if (valeur === NaN)` n’est-il jamais vrai ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label:
                '`NaN` n’est égal à rien, pas même à lui-même : il faut `Number.isNaN(valeur)`',
              correct: true,
            },
            { label: 'Il faut écrire `==`' },
            { label: '`NaN` s’écrit en minuscules' },
          ],
        },
        {
          question: 'Que renvoie `(12.345).toFixed(1)` ?',
          explanation: 'Relis la deuxième étape : quel type de valeur renvoie `toFixed` ?',
          options: [
            { label: 'Le texte `"12.3"`', correct: true },
            { label: 'Le nombre `12.3`' },
            { label: 'Le texte `"12.35"`' },
          ],
        },
      ],
    },

    // 12
    {
      slug: 'les-valeurs-vides',
      kind: 'lecon',
      title: 'Les valeurs vides',
      steps: [
        {
          type: 'explication',
          content:
            'Deux valeurs veulent dire « rien ». `undefined` (« non défini ») arrive tout seul : une variable sans valeur, une propriété absente, une fonction sans `return`. `null`, c’est **toi** qui le mets, pour dire clairement « pas de valeur ».',
        },
        {
          type: 'exemple',
          content:
            'Une variable déclarée sans valeur vaut `undefined`. Ici, on y met ensuite `null` pour dire : « pas encore de gagnant ».',
          code: `let gagnant;
console.log(gagnant);
gagnant = null;`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Lire une propriété de `undefined` ou de `null` provoque une `TypeError` : `null.nom` est une erreur. C’est l’une des erreurs les plus fréquentes en JavaScript. Vérifie avant de lire.',
        },
        {
          type: 'exemple',
          content: 'On vérifie le résultat de `find` avant de s’en servir :',
          code: `const equipes = [{ nom: "FC Matonge", victoires: 4 }];
const trouvee = equipes.find((e) => e.nom === "US Ngiri");
if (trouvee === undefined) {
  console.log("Équipe introuvable");
} else {
  console.log(trouvee.victoires);
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Dans une condition, `false`, `undefined`, `null`, `0`, `""` (le texte vide) et `NaN` comptent comme **faux** : on dit qu’ils sont *falsy*. Tout le reste compte comme vrai. `if (trouvee)` est une écriture courte, mais attention : elle écarte aussi `0`.',
        },
        {
          type: 'explication',
          content:
            'L’opérateur `?.` lit une propriété **seulement si** la valeur existe : `trouvee?.victoires` vaut `undefined`, au lieu de provoquer une erreur, quand `trouvee` est `undefined` ou `null`.',
        },
      ],
      quiz: [
        {
          question: 'Que vaut `x` après `let x;` ?',
          explanation: 'Relis la deuxième étape.',
          options: [{ label: '`undefined`', correct: true }, { label: '`null`' }, { label: '`0`' }],
        },
        {
          question:
            'Pourquoi `const e = equipes.find(estAbsente); console.log(e.nom);` provoque-t-il une `TypeError` ?',
          explanation: 'Relis la troisième étape, et la leçon « Chercher dans un tableau ».',
          options: [
            {
              label: '`find` n’a rien trouvé : `e` vaut `undefined`, qui n’a pas de propriété',
              correct: true,
            },
            { label: 'La propriété `nom` n’existe jamais' },
            { label: '`find` est mal écrit' },
          ],
        },
        {
          question:
            'Complète pour lire les victoires seulement si l’équipe existe : `trouvee___victoires`',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`?.`', correct: true },
            { label: '`.`' },
            { label: '`!.`' },
            { label: '`??`' },
          ],
        },
        {
          question: 'Laquelle de ces valeurs compte comme faux dans une condition ?',
          explanation: 'Relis la cinquième étape.',
          options: [{ label: '`0`', correct: true }, { label: '`"0"`' }, { label: '`[]`' }],
        },
        {
          question: 'Quelle différence y a-t-il entre `null` et `undefined` ?',
          explanation: 'Relis la première étape.',
          options: [
            {
              label:
                '`null` est mis volontairement pour dire « pas de valeur » ; `undefined` arrive tout seul',
              correct: true,
            },
            { label: 'Aucune différence' },
            { label: '`null` est une erreur' },
          ],
        },
      ],
    },

    // 13
    {
      slug: 'choisir-parmi-plusieurs-cas',
      kind: 'lecon',
      title: 'Choisir parmi plusieurs cas : switch',
      steps: [
        {
          type: 'explication',
          content:
            'Quand on compare **une même valeur** à plusieurs cas précis, `switch` est plus lisible qu’une longue suite de `else if`.',
        },
        {
          type: 'exemple',
          content:
            '`switch` compare `commune` à chaque `case` avec `===`. Deux `case` à la suite partagent le même code. `default` s’applique quand aucun cas ne correspond.',
          code: `function prixLivraison(commune) {
  switch (commune) {
    case "Lemba":
    case "Matete":
      return 2000;
    default:
      return 3000;
  }
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Ici, `return` sort de la fonction. Sans `return`, on termine chaque cas par `break`. Sans `break`, l’exécution **continue** dans le cas suivant : c’est une erreur fréquente.',
        },
        {
          type: 'exemple',
          content: 'Avec `break`, seul le bon cas s’exécute :',
          code: `const jour = "samedi";
switch (jour) {
  case "samedi":
    console.log("Match");
    break;
  default:
    console.log("Entraînement");
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            '`switch` compare avec `===` : `case "1"` ne correspond pas au nombre `1`. Pour des intervalles (« entre 10 et 15 »), garde plutôt `if` et `else if`.',
        },
      ],
      quiz: [
        {
          question:
            'Avec la fonction de la deuxième étape, que renvoie `prixLivraison("Matete")` ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`2000`', correct: true },
            { label: '`3000`' },
            { label: '`undefined`' },
          ],
        },
        {
          question: 'Complète pour le cas où aucune commune ne correspond : `___: return 3000;`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`default`', correct: true },
            { label: '`else`' },
            { label: '`case`' },
            { label: '`otherwise`' },
          ],
        },
        {
          question:
            'Avec `jour` qui vaut `"samedi"`, ce code affiche « Match » puis « Entraînement ». Pourquoi ? `switch (jour) { case "samedi": console.log("Match"); default: console.log("Entraînement"); }`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Il manque `break` après le premier cas', correct: true },
            { label: 'Il manque un `return`' },
            { label: '`default` doit être écrit en premier' },
          ],
        },
        {
          question: 'Avec `switch (1) { case "1": … }`, le cas `"1"` correspond-il ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Non, `switch` compare avec `===`', correct: true },
            { label: 'Oui' },
            { label: 'Seulement avec `break`' },
          ],
        },
        {
          question: 'Pour tester si une note est entre 10 et 15, que vaut-il mieux utiliser ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`if` et `else if`', correct: true },
            { label: '`switch`' },
            { label: '`for`' },
          ],
        },
      ],
    },

    // 14
    {
      slug: 'de-meilleurs-parametres',
      kind: 'lecon',
      title: 'De meilleurs paramètres',
      steps: [
        {
          type: 'exemple',
          content:
            'Une **valeur par défaut** s’utilise quand l’argument n’est pas donné : la console affiche `7000`, puis `5000`.',
          code: `function prixAvecLivraison(prix, livraison = 2000) {
  return prix + livraison;
}
console.log(prixAvecLivraison(5000));
console.log(prixAvecLivraison(5000, 0));`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'La valeur par défaut s’applique quand l’argument manque ou vaut `undefined`, mais pas quand il vaut `null` ou `0`.',
        },
        {
          type: 'explication',
          content:
            'Quand une fonction a beaucoup de paramètres, leur ordre devient difficile à retenir : dans `inscrire("Kevin", 17, "Lemba", true)`, que veut dire `true` ?',
        },
        {
          type: 'exemple',
          content:
            'On passe plutôt **un objet** : chaque valeur a un nom, et l’ordre ne compte plus. Ici, la fonction renvoie « Kevin (Lemba) ».',
          code: `function inscrire(joueur) {
  return joueur.nom + " (" + joueur.commune + ")";
}
inscrire({ nom: "Kevin", age: 17, commune: "Lemba" });`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Bonne habitude : une fonction qui reçoit un objet ne le modifie pas, sauf si c’est son rôle. Elle **renvoie** un résultat. Ainsi, l’appeler deux fois donne le même résultat, et elle est facile à vérifier.',
        },
      ],
      quiz: [
        {
          question:
            'Avec la fonction de la première étape, que renvoie `prixAvecLivraison(3000)` ?',
          explanation: 'Relis la première étape.',
          options: [{ label: '`5000`', correct: true }, { label: '`3000`' }, { label: '`NaN`' }],
        },
        {
          question:
            'Complète pour un taux de remise par défaut de 10 : `function remise(total, taux ___ 10) { … }`',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`=`', correct: true },
            { label: '`:`' },
            { label: '`==`' },
            { label: '`=>`' },
          ],
        },
        {
          question: 'Que renvoie `prixAvecLivraison(5000, 0)` ?',
          explanation: 'Relis la deuxième étape.',
          options: [{ label: '`5000`', correct: true }, { label: '`7000`' }, { label: '`NaN`' }],
        },
        {
          question: 'Quel appel est le plus clair à lire ?',
          explanation: 'Relis la troisième et la quatrième étape.',
          options: [
            {
              label: '`inscrire({ nom: "Awa", commune: "Gombe", capitaine: true })`',
              correct: true,
            },
            { label: '`inscrire("Awa", "Gombe", true)`' },
            { label: '`inscrire(true, "Awa")`' },
          ],
        },
        {
          question: 'Que conseille la leçon pour une fonction qui reçoit un objet ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Ne pas le modifier, et renvoyer un résultat', correct: true },
            { label: 'Toujours le modifier' },
            { label: 'Ne jamais rien renvoyer' },
          ],
        },
      ],
    },

    // 15
    {
      slug: 'destructuration-et-decomposition',
      kind: 'lecon',
      title: 'Déstructuration et décomposition',
      steps: [
        {
          type: 'exemple',
          content:
            'La **déstructuration** crée des variables à partir des propriétés d’un objet, en une ligne. La console affiche « AS Lemba ».',
          code: `const equipe = { nom: "AS Lemba", victoires: 2 };
const { nom, victoires } = equipe;
console.log(nom);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'Avec un tableau, on récupère les éléments selon leur position : `premier` vaut « Kalamu Sport ».',
          code: 'const [premier, deuxieme] = ["Kalamu Sport", "FC Matonge"];',
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'La **décomposition** `...` étale les éléments d’un tableau : `copie` est un nouveau tableau, et `plus` vaut `[1000, 2500, 800]`.',
          code: `const prix = [1000, 2500];
const copie = [...prix];
const plus = [...prix, 800];`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'Avec un objet, on copie toutes ses propriétés, et on peut en remplacer une : `apres.victoires` vaut `3`, et `avant` ne change pas.',
          code: `const avant = { nom: "AS Lemba", victoires: 2 };
const apres = { ...avant, victoires: 3 };`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Ces copies sont **superficielles** : si une propriété contient elle-même un tableau ou un objet, la copie partage ce tableau ou cet objet avec l’original.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour créer la variable `nom` à partir de l’objet : `const { ___ } = equipe;`',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`nom`', correct: true },
            { label: '`equipe.nom`' },
            { label: '`"nom"`' },
          ],
        },
        {
          question: 'Que vaut `b` après `const [a, b] = [10, 20, 30];` ?',
          explanation: 'Relis la deuxième étape.',
          options: [{ label: '`20`', correct: true }, { label: '`10`' }, { label: '`30`' }],
        },
        {
          question: 'Que donne `[...[1, 2], 3]` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`[1, 2, 3]`', correct: true },
            { label: '`[[1, 2], 3]`' },
            { label: '`[3, 1, 2]`' },
          ],
        },
        {
          question:
            'Après `const apres = avant; apres.victoires = 3;`, `avant.victoires` vaut aussi `3`. Pourquoi ?',
          explanation: 'Relis la quatrième étape : comment fait-on une vraie copie ?',
          options: [
            {
              label:
                '`apres` et `avant` désignent le même objet : il fallait une copie, `{ ...avant }`',
              correct: true,
            },
            { label: '`const` empêche la copie' },
            { label: 'Il fallait écrire `let`' },
          ],
        },
        {
          question:
            'Avec `const avant = { nom: "Lemba", victoires: 2 }; const apres = { ...avant, victoires: 5 };`, que vaut `avant.victoires` ?',
          explanation: 'Relis la quatrième étape.',
          options: [{ label: '`2`', correct: true }, { label: '`5`' }, { label: '`undefined`' }],
        },
      ],
    },

    // 16
    {
      slug: 'gerer-les-erreurs',
      kind: 'lecon',
      title: 'Gérer les erreurs',
      steps: [
        {
          type: 'explication',
          content:
            'Certaines situations empêchent une fonction de travailler : une quantité négative, un prix qui n’est pas un nombre. Plutôt que de renvoyer un résultat faux, la fonction peut **lancer une erreur** avec `throw`.',
        },
        {
          type: 'exemple',
          content: 'Une quantité négative n’a pas de sens : la fonction lance une erreur.',
          code: `function prixTotal(prix, quantite) {
  if (quantite < 0) {
    throw new Error("La quantité ne peut pas être négative");
  }
  return prix * quantite;
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            '`throw` arrête la fonction tout de suite, comme `return`, mais signale un problème. Si personne ne l’« attrape », le programme s’arrête, et l’erreur apparaît dans la console.',
        },
        {
          type: 'exemple',
          content:
            '`try` essaie le code ; si une erreur est lancée, on passe directement dans `catch`. La console affiche « Problème : La quantité ne peut pas être négative ».',
          code: `try {
  const total = prixTotal(1500, -2);
  console.log(total);
} catch (erreur) {
  console.log("Problème : " + erreur.message);
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            '`erreur.message` contient le texte donné à `new Error(…)`. Utilise `try…catch` là où une erreur est possible et où tu sais quoi faire : afficher un message clair au visiteur plutôt qu’une page cassée.',
        },
      ],
      quiz: [
        {
          question: 'Complète pour lancer une erreur : `___ new Error("Prix invalide");`',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`throw`', correct: true },
            { label: '`return`' },
            { label: '`catch`' },
            { label: '`error`' },
          ],
        },
        {
          question:
            'Qu’affiche ce code ? `try { throw new Error("Oups"); } catch (e) { console.log(e.message); }`',
          explanation: 'Relis la quatrième et la dernière étape.',
          options: [
            { label: '`Oups`', correct: true },
            { label: '`Error`' },
            { label: 'Rien du tout' },
          ],
        },
        {
          question:
            'Avec la fonction de la deuxième étape, le bloc `catch` s’exécute-t-il pour `prixTotal(1500, 2)` ?',
          explanation: 'Relis la deuxième et la quatrième étape.',
          options: [
            { label: 'Non, aucune erreur n’est lancée', correct: true },
            { label: 'Oui, toujours' },
            { label: 'Oui, mais après le `try`' },
          ],
        },
        {
          question:
            'Pourquoi aucun message n’apparaît-il ? `try { prixTotal(1500, -2); } catch (e) { }`',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label: 'Le bloc `catch` est vide : l’erreur est attrapée, mais rien n’est affiché',
              correct: true,
            },
            { label: '`throw` ne fonctionne pas dans une fonction' },
            { label: 'Il manque un deuxième `try`' },
          ],
        },
        {
          question: 'Que contient `erreur.message` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Le texte donné à `new Error(…)`', correct: true },
            { label: 'Le numéro de la ligne' },
            { label: 'Le nom de la fonction' },
          ],
        },
      ],
    },

    // 17
    {
      slug: 'lire-le-ternaire-et-reduce',
      kind: 'lecon',
      title: 'Lire le code des autres : le ternaire et reduce()',
      steps: [
        {
          type: 'explication',
          content:
            'Dans ce cours, on écrit les choix avec `if` et `else`, et les totaux avec une boucle : c’est plus lisible pour débuter. Mais tu croiseras deux autres écritures dans le code des autres. Apprenons à les **lire**.',
        },
        {
          type: 'exemple',
          content:
            'L’**opérateur ternaire** `condition ? valeurA : valeurB` donne `valeurA` si la condition est vraie, sinon `valeurB`. Ici, `points` vaut 13, donc `statut` vaut « qualifiée ».',
          code: `const points = 13;
const statut = points >= 10 ? "qualifiée" : "éliminée";`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content: 'La même chose, écrite avec `if` et `else` :',
          code: `let statut;
if (points >= 10) {
  statut = "qualifiée";
} else {
  statut = "éliminée";
}`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            '`reduce` réduit un tableau à **une seule valeur**. Il part de la valeur de départ (`0`), puis appelle la fonction pour chaque élément : `somme` est l’accumulateur, `n` l’élément. Ici, `total` vaut `11`.',
          code: 'const total = [4, 2, 5].reduce((somme, n) => somme + n, 0);',
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'La même chose avec une boucle et un accumulateur, comme dans la leçon « Calculer un total » :',
          code: `let total = 0;
for (const n of [4, 2, 5]) {
  total += n;
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Pour lire un ternaire, repère le `?` (la question) et le `:` (le « sinon »). Pour lire un `reduce`, repère la valeur de départ (le dernier argument) et ce que la fonction ajoute à chaque tour. Évite les ternaires imbriqués : ils deviennent vite illisibles.',
        },
      ],
      quiz: [
        {
          question:
            'Que vaut `message` ? `const age = 15; const message = age >= 18 ? "Majeur" : "Mineur";`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`"Mineur"`', correct: true },
            { label: '`"Majeur"`' },
            { label: '`true`' },
          ],
        },
        {
          question: 'Que vaut `[1, 2, 3].reduce((s, n) => s + n, 10)` ?',
          explanation: 'Relis la quatrième étape : d’où part l’accumulateur ?',
          options: [{ label: '`16`', correct: true }, { label: '`6`' }, { label: '`10`' }],
        },
        {
          question:
            'Quel code avec `if` et `else` fait la même chose que `const prix = membre ? 1000 : 1500;` ?',
          explanation: 'Relis la deuxième et la troisième étape.',
          options: [
            {
              label: '`let prix; if (membre) { prix = 1000; } else { prix = 1500; }`',
              correct: true,
            },
            { label: '`let prix; if (membre) { prix = 1500; } else { prix = 1000; }`' },
            { label: '`const prix = 1000 + 1500;`' },
          ],
        },
        {
          question:
            'Dans `condition ? a : b`, que donne le ternaire quand la condition est fausse ?',
          explanation: 'Relis la deuxième étape.',
          options: [{ label: '`b`', correct: true }, { label: '`a`' }, { label: '`undefined`' }],
        },
        {
          question: 'Dans `liste.reduce((somme, n) => somme + n, 0)`, à quoi sert le `0` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'C’est la valeur de départ de l’accumulateur', correct: true },
            { label: 'C’est le premier élément du tableau' },
            { label: 'C’est le nombre de tours' },
          ],
        },
      ],
    },

    // 18
    {
      slug: 'recapitulatif',
      kind: 'lecon',
      title: 'Récapitulatif : le classement du championnat',
      steps: [
        {
          type: 'explication',
          content: 'Récapitulons le niveau avec le classement du championnat du quartier.',
        },
        {
          type: 'exemple',
          content: 'Un tableau d’objets :',
          code: `const equipes = [
  { nom: "FC Matonge", victoires: 4, nuls: 1 },
  { nom: "AS Lemba", victoires: 2, nuls: 3 },
  { nom: "Kalamu Sport", victoires: 5, nuls: 0 },
];`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'Une fonction qui lit un objet, puis `filter` et `map` enchaînés : les équipes à 10 points ou plus, « FC Matonge » (13 points) et « Kalamu Sport » (15 points).',
          code: `function points(equipe) {
  return equipe.victoires * 3 + equipe.nuls;
}
const qualifiees = equipes
  .filter((e) => points(e) >= 10)
  .map((e) => e.nom);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'Un tri sur une copie, du plus grand au plus petit nombre de points : la console affiche « Kalamu Sport ». Après ce QCM, l’exercice te demandera d’écrire ces fonctions toi-même.',
          code: `const classement = equipes
  .slice()
  .sort((a, b) => points(b) - points(a));
console.log(classement[0].nom);`,
          codeLanguage: 'js',
        },
      ],
      quiz: [
        {
          question:
            'Avec `points` de l’exemple, que renvoie `points({ nom: "AS Lemba", victoires: 2, nuls: 3 })` ?',
          explanation: 'Revois la leçon « Les objets ».',
          options: [{ label: '`9`', correct: true }, { label: '`5`' }, { label: '`6`' }],
        },
        {
          question:
            'Complète pour garder seulement les équipes à 10 points ou plus : `equipes.___((e) => points(e) >= 10)`',
          explanation: 'Revois la leçon « Filtrer un tableau ».',
          options: [{ label: '`filter`', correct: true }, { label: '`map`' }, { label: '`find`' }],
        },
        {
          question: 'Pourquoi `equipes` change-t-il d’ordre après `equipes.sort(parPoints)` ?',
          explanation: 'Revois la leçon « Trier un tableau ».',
          options: [
            { label: '`sort` modifie le tableau d’origine', correct: true },
            { label: '`parPoints` est mal écrite' },
            { label: '`const` ne fonctionne pas avec les tableaux' },
          ],
        },
        {
          question: 'Avec le tableau de l’exemple, que vaut `equipes[2].nom` ?',
          explanation: 'Revois la leçon « Les tableaux d’objets ».',
          options: [
            { label: '`"Kalamu Sport"`', correct: true },
            { label: '`"AS Lemba"`' },
            { label: '`undefined`' },
          ],
        },
        {
          question: 'Quelle fonction fléchée renvoie le nom d’une équipe ?',
          explanation: 'Revois la leçon « Les fonctions fléchées ».',
          options: [
            { label: '`(e) => e.nom`', correct: true },
            { label: '`(e) => { e.nom; }`' },
            { label: '`(e) => return e.nom`' },
          ],
        },
        {
          question: 'Que renvoie `find` quand aucun élément ne convient ?',
          explanation: 'Revois la leçon « Chercher dans un tableau ».',
          options: [{ label: '`undefined`', correct: true }, { label: '`-1`' }, { label: '`[]`' }],
        },
      ],
    },
  ],

  exercise: {
    title: 'Le classement du championnat',
    instructions: `Le tableau \`equipes\` est déjà écrit : ne le modifie pas. Écris :
- \`points(equipe)\` : 3 points par victoire et 1 point par nul ;
- \`qualifiees(liste)\` : les noms des équipes qui ont au moins 10 points, dans l’ordre de la liste ;
- \`meilleureEquipe(liste)\` : le nom de l’équipe qui a le plus de points, ou \`null\` si la liste est vide ;
- \`classement(liste)\` : les noms, du plus grand au plus petit nombre de points, **sans modifier** la liste ;
- \`initiales(nom)\` : la première lettre de chaque mot, en majuscules (\`"as lemba"\` donne \`"AL"\`) ;
- enfin, affiche exactement \`Premier : Kalamu Sport\`, grâce au premier nom de \`classement(equipes)\`. N’affiche rien d’autre, et le tableau \`equipes\` doit garder son ordre.`,
    language: 'js',
    starterCode: `// Les équipes du championnat (ne les modifie pas)
${EQUIPES_CODE}

// 1. Les points d’une équipe : 3 par victoire, 1 par nul
function points(equipe) {

}

// 2. Les noms des équipes qui ont au moins 10 points
function qualifiees(liste) {

}

// 3. Le nom de l’équipe qui a le plus de points (null si la liste est vide)
function meilleureEquipe(liste) {

}

// 4. Les noms, du plus grand au plus petit nombre de points
function classement(liste) {

}

// 5. Les initiales d’un nom, en majuscules
function initiales(nom) {

}

// 6. Afficher « Premier : » suivi du premier nom du classement

`,
    checks: [
      {
        label: 'Une équipe avec 4 victoires et 1 nul a 13 points',
        kind: 'js_function_returns',
        function: 'points',
        args: [{ nom: 'Test', victoires: 4, nuls: 1, defaites: 1 }],
        expected: 13,
        hint: 'Revois la leçon « Les objets » : lis les propriétés `victoires` et `nuls`.',
      },
      {
        label: 'Le tableau `equipes` garde son ordre de départ',
        kind: 'js_variable_equals',
        variable: 'equipes',
        expected: EQUIPES,
        hint: 'Revois la leçon « Trier un tableau » : `sort` modifie le tableau d’origine, trie une copie.',
      },
      {
        label: '`qualifiees(equipes)` renvoie les deux équipes qualifiées, dans l’ordre',
        kind: 'js_function_returns',
        function: 'qualifiees',
        args: [EQUIPES],
        expected: ['FC Matonge', 'Kalamu Sport'],
        hint: 'Revois les leçons « Filtrer un tableau » et « Transformer un tableau ».',
      },
      {
        label: '`qualifiees([])` renvoie un tableau vide',
        kind: 'js_function_returns',
        function: 'qualifiees',
        args: [[]],
        expected: [],
      },
      {
        label: '`meilleureEquipe(equipes)` renvoie « Kalamu Sport »',
        kind: 'js_function_returns',
        function: 'meilleureEquipe',
        args: [EQUIPES],
        expected: 'Kalamu Sport',
        hint: 'Revois la leçon « Calculer un total » : un accumulateur garde la meilleure équipe.',
      },
      {
        label: '`meilleureEquipe([])` renvoie `null`',
        kind: 'js_function_returns',
        function: 'meilleureEquipe',
        args: [[]],
        expected: null,
        hint: 'Revois la leçon « Les valeurs vides » : vérifie la longueur de la liste d’abord.',
      },
      {
        label: '`classement(equipes)` renvoie les noms dans l’ordre des points',
        kind: 'js_function_returns',
        function: 'classement',
        args: [EQUIPES],
        expected: ['Kalamu Sport', 'FC Matonge', 'AS Lemba', 'US Ngiri'],
        hint: 'Revois la leçon « Trier un tableau » : trie une copie, du plus grand au plus petit.',
      },
      {
        label: '`initiales("FC Matonge")` renvoie `"FM"`',
        kind: 'js_function_returns',
        function: 'initiales',
        args: ['FC Matonge'],
        expected: 'FM',
        hint: 'Revois la leçon « Les méthodes du texte » : `split`, puis la première lettre de chaque mot.',
      },
      {
        label: '`initiales("as lemba")` renvoie `"AL"`, en majuscules',
        kind: 'js_function_returns',
        function: 'initiales',
        args: ['as lemba'],
        expected: 'AL',
        hint: 'Revois la leçon « Les méthodes du texte » : `toUpperCase`.',
      },
      {
        label: 'Le programme affiche exactement « Premier : Kalamu Sport »',
        kind: 'js_console_output',
        lines: ['Premier : Kalamu Sport'],
        hint: 'Le programme ne doit afficher que « Premier : Kalamu Sport » : retire tout autre `console.log`, et vérifie les espaces.',
      },
    ],
    solution: `// Les équipes du championnat (ne les modifie pas)
${EQUIPES_CODE}

// 1. Les points d’une équipe : 3 par victoire, 1 par nul
function points(equipe) {
  return equipe.victoires * 3 + equipe.nuls;
}

// 2. Les noms des équipes qui ont au moins 10 points
function qualifiees(liste) {
  return liste.filter((e) => points(e) >= 10).map((e) => e.nom);
}

// 3. Le nom de l’équipe qui a le plus de points (null si la liste est vide)
function meilleureEquipe(liste) {
  if (liste.length === 0) {
    return null;
  }
  let meilleure = liste[0];
  for (const equipe of liste) {
    if (points(equipe) > points(meilleure)) {
      meilleure = equipe;
    }
  }
  return meilleure.nom;
}

// 4. Les noms, du plus grand au plus petit nombre de points
function classement(liste) {
  return liste
    .slice()
    .sort((a, b) => points(b) - points(a))
    .map((e) => e.nom);
}

// 5. Les initiales d’un nom, en majuscules
function initiales(nom) {
  let resultat = "";
  for (const mot of nom.split(" ")) {
    resultat += mot[0].toUpperCase();
  }
  return resultat;
}

// 6. Afficher « Premier : » suivi du premier nom du classement
console.log("Premier : " + classement(equipes)[0]);
`,
  },
})
