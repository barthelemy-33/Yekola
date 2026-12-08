import { defineLevel } from '#services/content/define'

/**
 * Cours JavaScript, niveau difficile : JavaScript dans la page.
 * Fil rouge des exemples : la boutique en ligne de pagnes.
 *
 * Le bac à sable des exercices n'a ni page (DOM), ni setTimeout, ni
 * localStorage, ni fetch : ces notions sont enseignées par des questions
 * de lecture de code, et l'exercice porte sur la logique et une promesse.
 */
const LIGNE_WAX = { id: 1, nom: 'Wax hollandais', prix: 25000 }
const LIGNE_JAVA = { id: 3, nom: 'Pagne java', prix: 15000 }

export default defineLevel({
  title: 'JavaScript dans la page',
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
            'Révisons l’essentiel du niveau intermédiaire : objets, `filter`, `map`, fonctions fléchées et gestion des erreurs.',
        },
        {
          type: 'exemple',
          content: 'Un tableau d’objets, filtré avec une fonction fléchée :',
          code: `const produits = [
  { nom: "Wax", prix: 25000 },
  { nom: "Java", prix: 15000 },
];
const chers = produits.filter((p) => p.prix > 20000);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content: 'Avec `map`, on garde seulement les noms : `noms` vaut `["Wax", "Java"]`.',
          code: 'const noms = produits.map((p) => p.nom);',
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Dans ce dernier niveau, tu vas faire agir JavaScript sur la page (le **DOM**), garder des données, attendre des réponses avec les **promesses**, et organiser ton code avec des **classes**.',
        },
      ],
      quiz: [
        {
          question: 'Avec les produits de la deuxième étape, que vaut `chers` ?',
          explanation: 'Revois la leçon « Filtrer un tableau » du niveau intermédiaire.',
          options: [
            { label: '`[{ nom: "Wax", prix: 25000 }]`', correct: true },
            { label: '`[{ nom: "Java", prix: 15000 }]`' },
            { label: '`["Wax"]`' },
          ],
        },
        {
          question: 'Complète pour récupérer les noms : `produits.___((p) => p.nom)`',
          explanation: 'Revois la leçon « Transformer un tableau ».',
          options: [{ label: '`map`', correct: true }, { label: '`filter`' }, { label: '`find`' }],
        },
        {
          question:
            'Pourquoi `[1, 2].map((n) => { n * 2; })` donne-t-il `[undefined, undefined]` ?',
          explanation: 'Revois la leçon « Les fonctions fléchées ».',
          options: [
            { label: 'Avec des accolades, il faut écrire `return`', correct: true },
            { label: '`map` ne marche pas avec des nombres' },
            { label: 'Il manque des parenthèses autour de `n`' },
          ],
        },
        {
          question: 'Qu’affiche `const p = { nom: "Wax" }; console.log(p.prix);` ?',
          explanation: 'Revois la leçon « Les objets ».',
          options: [
            { label: '`undefined`', correct: true },
            { label: 'Une erreur' },
            { label: '`0`' },
          ],
        },
        {
          question: 'Que fait `throw new Error("Prix invalide")` ?',
          explanation: 'Revois la leçon « Gérer les erreurs ».',
          options: [
            { label: 'Il lance une erreur et arrête la fonction', correct: true },
            { label: 'Il affiche un message dans la page' },
            { label: 'Il renvoie le texte « Prix invalide »' },
          ],
        },
      ],
    },

    // 2
    {
      slug: 'le-dom',
      kind: 'lecon',
      title: 'Le DOM : la page vue par JavaScript',
      steps: [
        {
          type: 'explication',
          content:
            'Quand le navigateur lit le HTML, il construit en mémoire un **arbre** d’objets : le **DOM** (*Document Object Model*). Chaque balise devient un **élément**, rangé dans son parent, comme les branches d’un arbre.',
        },
        {
          type: 'exemple',
          content:
            'Dans cet arbre, `<body>` contient `<h1>` et `<ul>`, et `<ul>` contient deux `<li>` :',
          code: `<body>
  <h1>Pagnes Mama Grâce</h1>
  <ul>
    <li>Wax</li>
    <li>Java</li>
  </ul>
</body>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'JavaScript accède à cet arbre par l’objet `document`. Quand on modifie le DOM, le navigateur met la page à jour tout de suite, sans la recharger.',
        },
        {
          type: 'explication',
          content:
            'Le fichier HTML, lui, ne change pas : si on recharge la page, les modifications faites par JavaScript disparaissent. Le DOM, c’est la page **vivante**, en mémoire.',
        },
        {
          type: 'explication',
          content:
            'Pour que le script trouve les éléments, ils doivent exister quand il s’exécute. On relie donc le script **en bas** du `<body>`, ou dans le `<head>` avec l’attribut `defer`, vu dans le cours HTML.',
        },
      ],
      quiz: [
        {
          question: 'Qu’est-ce que le DOM ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'L’arbre des éléments de la page, en mémoire', correct: true },
            { label: 'Une balise HTML' },
            { label: 'Un fichier CSS' },
          ],
        },
        {
          question: 'Dans l’exemple de la deuxième étape, quel élément contient les deux `<li>` ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`<ul>`', correct: true },
            { label: '`<h1>`' },
            { label: '`<body>`, directement' },
          ],
        },
        {
          question:
            'Complète pour que le script attende la page, depuis le `<head>` : `<script src="script.js" ___></script>`',
          explanation: 'Relis la dernière étape.',
          options: [{ label: '`defer`', correct: true }, { label: '`wait`' }, { label: '`later`' }],
        },
        {
          question:
            'Le script de Kevin, relié en haut du `<head>` sans `defer`, ne trouve pas le bouton de la page. Pourquoi ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Le script s’exécute avant que le bouton existe', correct: true },
            { label: 'Le bouton n’a pas de classe' },
            { label: 'JavaScript ne peut pas lire le HTML' },
          ],
        },
        {
          question: 'Si on recharge la page, que deviennent les changements faits par JavaScript ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Ils disparaissent : le fichier HTML n’a pas changé', correct: true },
            { label: 'Ils restent affichés' },
            { label: 'Ils sont écrits dans le fichier HTML' },
          ],
        },
      ],
    },

    // 3
    {
      slug: 'trouver-des-elements',
      kind: 'lecon',
      title: 'Trouver des éléments',
      steps: [
        {
          type: 'explication',
          content:
            '`document.querySelector(selecteur)` renvoie le **premier** élément qui correspond au sélecteur CSS, ou `null` s’il n’y en a aucun.',
        },
        {
          type: 'exemple',
          content: 'La page de la boutique :',
          code: `<h1 id="titre">Pagnes Mama Grâce</h1>
<p class="prix">25000 FC</p>
<p class="prix">15000 FC</p>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content:
            'On utilise les mêmes sélecteurs qu’en CSS : `#titre` pour un `id`, `.prix` pour une classe. `premierPrix` est le premier paragraphe de classe `prix`.',
          code: `const titre = document.querySelector("#titre");
const premierPrix = document.querySelector(".prix");`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            '`querySelectorAll` renvoie **tous** les éléments qui correspondent, dans une liste qu’on parcourt avec `for…of`. La console affiche `2`, puis les deux prix.',
          code: `const prix = document.querySelectorAll(".prix");
console.log(prix.length);
for (const p of prix) {
  console.log(p.textContent);
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Si le sélecteur ne trouve rien, `querySelector` renvoie `null`, et lire ensuite une propriété provoque une `TypeError`. Vérifie le sélecteur : un `#` ou un `.` oublié est l’erreur la plus fréquente.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour trouver `<p class="prix">` : `document.querySelector("___prix")`',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '`.`', correct: true }, { label: '`#`' }, { label: '`>`' }],
        },
        {
          question:
            'Avec la page de la deuxième étape, que vaut `document.querySelectorAll(".prix").length` ?',
          explanation: 'Relis la quatrième étape.',
          options: [{ label: '`2`', correct: true }, { label: '`1`' }, { label: '`0`' }],
        },
        {
          question:
            'Que renvoie `document.querySelector("#panier")` si aucun élément n’a cet `id` ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`null`', correct: true },
            { label: '`undefined`' },
            { label: '`[]`' },
          ],
        },
        {
          question:
            'Avec `<h1 id="titre">`, pourquoi `document.querySelector("titre").textContent` provoque-t-il une `TypeError` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label:
                'Sans `#`, le sélecteur cherche une balise `<titre>`, qui n’existe pas : il renvoie `null`',
              correct: true,
            },
            { label: '`textContent` n’existe pas pour un titre' },
            { label: 'Il faut des guillemets simples' },
          ],
        },
        {
          question: 'Quelle méthode renvoie tous les éléments qui correspondent ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`querySelectorAll`', correct: true },
            { label: '`querySelector`' },
            { label: '`getAll`' },
          ],
        },
      ],
    },

    // 4
    {
      slug: 'modifier-le-contenu',
      kind: 'lecon',
      title: 'Modifier le contenu',
      steps: [
        {
          type: 'exemple',
          content: 'Un paragraphe de la page :',
          code: '<p id="total">Total : 0 FC</p>',
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content:
            '`textContent` lit ou remplace le **texte** d’un élément. Ici, le paragraphe affiche maintenant « Total : 40000 FC ».',
          code: `const total = document.querySelector("#total");
total.textContent = "Total : 40000 FC";`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            '`innerHTML`, lui, remplace le **HTML** à l’intérieur d’un élément : les balises écrites dans le texte deviennent de vrais éléments.',
        },
        {
          type: 'explication',
          content:
            '**Danger** : ne mets jamais dans `innerHTML` un texte qui vient d’un visiteur (un nom, un commentaire). Quelqu’un de mal intentionné pourrait y glisser du code qui s’exécuterait chez les autres visiteurs : c’est une **injection** (une faille XSS). Avec `textContent`, le texte reste du texte.',
        },
        {
          type: 'exemple',
          content:
            'Pour un champ de formulaire, on lit ce que le visiteur a tapé avec `value`, qui est toujours un texte :',
          code: `<input type="text" id="nom">
<script>
  const nom = document.querySelector("#nom").value;
</script>`,
          codeLanguage: 'html',
        },
      ],
      quiz: [
        {
          question: 'Complète pour afficher le total : `total.___ = "Total : 5000 FC";`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`textContent`', correct: true },
            { label: '`value`' },
            { label: '`text`' },
          ],
        },
        {
          question:
            'Après `total.textContent = "<strong>5000</strong>";`, que voit-on dans la page ?',
          explanation:
            'Relis la deuxième et la dernière étape : que devient un texte avec `textContent` ?',
          options: [
            { label: 'Le texte `<strong>5000</strong>`, avec les balises écrites', correct: true },
            { label: '5000 en gras' },
            { label: 'Rien du tout' },
          ],
        },
        {
          question:
            'Grâce affiche les commentaires des clients avec `zone.innerHTML = commentaire;`. Quel est le risque ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label: 'Un commentaire peut contenir du code qui s’exécute chez les autres visiteurs',
              correct: true,
            },
            { label: 'Aucun risque' },
            { label: 'Le commentaire sera trop long' },
          ],
        },
        {
          question: 'Quel code lit ce que le visiteur a tapé dans `<input id="nom">` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`document.querySelector("#nom").value`', correct: true },
            { label: '`document.querySelector("#nom").textContent`' },
            { label: '`document.querySelector("nom").value`' },
          ],
        },
        {
          question: 'De quel type est toujours la `value` d’un champ texte ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Un texte', correct: true },
            { label: 'Un nombre' },
            { label: 'Un booléen' },
          ],
        },
      ],
    },

    // 5
    {
      slug: 'modifier-l-apparence',
      kind: 'lecon',
      title: 'Modifier l’apparence',
      steps: [
        {
          type: 'explication',
          content:
            'Pour changer l’apparence, on garde le style dans le CSS, et on change les **classes** de l’élément avec JavaScript, grâce à `classList`.',
        },
        {
          type: 'exemple',
          content: 'Le CSS prépare les classes :',
          code: `.cache {
  display: none;
}
.important {
  color: darkred;
}`,
          codeLanguage: 'css',
        },
        {
          type: 'exemple',
          content:
            '`add` ajoute une classe, `remove` en retire une. Le paragraphe `#promo` devient visible, et rouge foncé.',
          code: `const promo = document.querySelector("#promo");
promo.classList.add("important");
promo.classList.remove("cache");`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            '`toggle` ajoute la classe si elle est absente, et la retire si elle est présente : parfait pour ouvrir et fermer un menu. `classList.contains("ouvert")` dit si la classe est là.',
          code: `const menu = document.querySelector("#menu");
menu.classList.toggle("ouvert");`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'On peut aussi écrire `element.style.color = "red"`, mais le style se retrouve mélangé au JavaScript. Préfère les classes : le style reste au même endroit, dans le CSS, et il est plus facile à modifier.',
        },
      ],
      quiz: [
        {
          question: 'Complète pour ajouter la classe `ouvert` : `menu.classList.___("ouvert");`',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '`add`', correct: true }, { label: '`push`' }, { label: '`set`' }],
        },
        {
          question:
            'Le menu a déjà la classe `ouvert`. Que fait `menu.classList.toggle("ouvert")` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Il retire la classe', correct: true },
            { label: 'Il l’ajoute une deuxième fois' },
            { label: 'Rien' },
          ],
        },
        {
          question: 'Quel code cache `#promo`, avec la classe `.cache` du CSS ?',
          explanation: 'Relis la deuxième et la troisième étape.',
          options: [
            { label: '`promo.classList.add("cache");`', correct: true },
            { label: '`promo.classList.add(".cache");`' },
            { label: '`promo.class = "cache";`' },
          ],
        },
        {
          question: 'Pourquoi `promo.classList.add(".important")` ne colore-t-il pas le texte ?',
          explanation: 'Relis l’exemple de la troisième étape.',
          options: [
            { label: 'Le nom de la classe s’écrit sans le point', correct: true },
            { label: 'Il faut utiliser `remove`' },
            { label: '`classList` n’existe pas' },
          ],
        },
        {
          question: 'Pourquoi préférer les classes à `element.style` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label: 'Le style reste dans le CSS, et il est plus facile à modifier',
              correct: true,
            },
            { label: 'C’est obligatoire en JavaScript' },
            { label: '`style` ne fonctionne pas sur téléphone' },
          ],
        },
      ],
    },

    // 6
    {
      slug: 'creer-des-elements',
      kind: 'lecon',
      title: 'Créer des éléments',
      steps: [
        {
          type: 'explication',
          content:
            'JavaScript peut **créer** de nouveaux éléments et les ajouter à la page, par exemple pour afficher une liste de produits à partir d’un tableau.',
        },
        {
          type: 'exemple',
          content:
            '`createElement` crée un élément, vide et hors de la page. On le remplit, puis `append` l’ajoute à la fin de la liste `#produits` : il apparaît alors dans la page.',
          code: `const li = document.createElement("li");
li.textContent = "Wax hollandais";
const liste = document.querySelector("#produits");
liste.append(li);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content: 'Avec une boucle, on affiche tout un tableau dans la liste `#produits` :',
          code: `const liste = document.querySelector("#produits");
const produits = ["Wax", "Super wax", "Java"];
for (const nom of produits) {
  const li = document.createElement("li");
  li.textContent = nom;
  liste.append(li);
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Pour vider un élément avant de le remplir à nouveau, on peut écrire `liste.textContent = ""`. Et `element.remove()` retire un élément de la page.',
        },
        {
          type: 'explication',
          content:
            'Un élément créé n’apparaît pas tant qu’il n’est pas ajouté à un élément de la page. Et avec `textContent`, les noms tapés par les visiteurs restent du texte : pas d’injection possible.',
        },
      ],
      quiz: [
        {
          question: 'Complète pour créer un paragraphe : `const p = document.___("p");`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`createElement`', correct: true },
            { label: '`querySelector`' },
            { label: '`newElement`' },
          ],
        },
        {
          question:
            'Kevin crée un `<li>` et lui donne un texte, mais il n’apparaît pas dans la page. Que manque-t-il ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'L’ajouter à la page, par exemple avec `liste.append(li)`', correct: true },
            { label: 'Lui donner un `id`' },
            { label: 'Un `return`' },
          ],
        },
        {
          question:
            'Après la boucle de la troisième étape, combien de `<li>` contient la liste, vide au départ ?',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '3', correct: true }, { label: '1' }, { label: '0' }],
        },
        {
          question: 'Quel code vide la liste ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`liste.textContent = "";`', correct: true },
            { label: '`liste = [];`' },
            { label: '`liste.length = 0;`' },
          ],
        },
        {
          question: 'Pourquoi remplir les éléments créés avec `textContent` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Le texte reste du texte : pas d’injection possible', correct: true },
            { label: 'C’est plus rapide' },
            { label: 'C’est la seule façon d’écrire du texte' },
          ],
        },
      ],
    },

    // 7
    {
      slug: 'les-evenements',
      kind: 'lecon',
      title: 'Les événements',
      steps: [
        {
          type: 'explication',
          content:
            'Un **événement** est quelque chose qui arrive dans la page : un clic (ou un toucher), une touche du clavier, l’envoi d’un formulaire. `addEventListener` dit quelle fonction appeler quand l’événement arrive.',
        },
        {
          type: 'exemple',
          content: 'Un bouton et un compteur :',
          code: `<button id="ajouter" type="button">Ajouter au panier</button>
<p id="compteur">0 article</p>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content:
            'À chaque clic, le compteur augmente. La fonction donnée à `addEventListener` est souvent une fonction fléchée.',
          code: `const bouton = document.querySelector("#ajouter");
const compteur = document.querySelector("#compteur");
let articles = 0;
bouton.addEventListener("click", () => {
  articles++;
  compteur.textContent = articles + " article(s)";
});`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'La fonction reçoit un objet **événement**, souvent nommé `event` : `event.target` est l’élément qui a reçu l’événement. C’est utile quand un même code gère plusieurs boutons.',
        },
        {
          type: 'explication',
          content:
            'Pour une action, utilise un vrai `<button>` : il fonctionne au toucher, au clavier (touches Entrée et Espace) et avec un lecteur d’écran. Un `<div>` avec un écouteur de clic ne marche qu’à la souris ou au toucher.',
        },
        {
          type: 'explication',
          content:
            'D’autres événements utiles : `"input"` (le contenu d’un champ change), `"submit"` (un formulaire est envoyé), `"keydown"` (une touche est enfoncée).',
        },
      ],
      quiz: [
        {
          question: 'Complète pour réagir au clic : `bouton.addEventListener("___", ajouter);`',
          explanation: 'Relis la première étape et l’exemple de la troisième.',
          options: [
            { label: '`click`', correct: true },
            { label: '`onclick`' },
            { label: '`touch`' },
            { label: '`press`' },
          ],
        },
        {
          question:
            'Avec le code de la troisième étape, qu’affiche le compteur après trois clics ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '« 3 article(s) »', correct: true },
            { label: '« 0 article »' },
            { label: '« 1 article(s) »' },
          ],
        },
        {
          question:
            'Avec `bouton.addEventListener("click", ajouter());`, la fonction s’exécute une seule fois, au chargement. Pourquoi ?',
          explanation: 'Relis la première étape : que faut-il donner à `addEventListener` ?',
          options: [
            {
              label:
                'Les parenthèses appellent la fonction tout de suite, au lieu de la donner à `addEventListener`',
              correct: true,
            },
            { label: '`click` doit s’écrire en majuscules' },
            { label: 'Il manque le paramètre `event`' },
          ],
        },
        {
          question: 'Que désigne `event.target` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'L’élément qui a reçu l’événement', correct: true },
            { label: 'La page entière' },
            { label: 'Le fichier JavaScript' },
          ],
        },
        {
          question: 'Pourquoi utiliser un `<button>` plutôt qu’un `<div>` cliquable ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            {
              label: 'Il fonctionne aussi au clavier et avec un lecteur d’écran',
              correct: true,
            },
            { label: 'Il est plus joli' },
            { label: 'JavaScript ne marche qu’avec les boutons' },
          ],
        },
        {
          question: 'Quel événement se produit quand le contenu d’un champ change ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`"input"`', correct: true },
            { label: '`"click"`' },
            { label: '`"submit"`' },
          ],
        },
      ],
    },

    // 8
    {
      slug: 'les-formulaires-en-javascript',
      kind: 'lecon',
      title: 'Les formulaires en JavaScript',
      steps: [
        {
          type: 'exemple',
          content: 'Un formulaire d’inscription :',
          code: `<form id="inscription">
  <label for="nom">Ton nom</label>
  <input type="text" id="nom" name="nom" required>
  <button type="submit">S’inscrire</button>
  <p id="message"></p>
</form>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content:
            'On écoute l’événement `submit` du **formulaire**, pas le clic du bouton : il se déclenche aussi quand on valide avec la touche Entrée (dans un formulaire qui a un bouton d’envoi).',
          code: `const formulaire = document.querySelector("#inscription");
formulaire.addEventListener("submit", (event) => {
  event.preventDefault();
  const nom = document.querySelector("#nom").value.trim();
  const message = document.querySelector("#message");
  message.textContent = "Bienvenue, " + nom + " !";
});`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Par défaut, envoyer un formulaire charge une nouvelle page. `event.preventDefault()` **annule** ce comportement : JavaScript traite les données lui-même, sans recharger.',
        },
        {
          type: 'explication',
          content:
            'Vérifie les données avant de les utiliser, et affiche les erreurs **en texte**, près du champ concerné, pas seulement avec une couleur. Les attributs HTML (`required`, `minlength`…) font une première vérification ; le serveur, lui, doit toujours vérifier à nouveau.',
        },
        {
          type: 'explication',
          content:
            '`value` est toujours un texte : pense à `trim()` pour retirer les espaces, et à `Number()` pour obtenir un nombre.',
        },
      ],
      quiz: [
        {
          question: 'Complète pour empêcher le rechargement de la page : `event.___();`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`preventDefault`', correct: true },
            { label: '`stop`' },
            { label: '`cancel`' },
          ],
        },
        {
          question:
            'Le message de Christelle apparaît une fraction de seconde, puis la page se recharge. Que manque-t-il ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`event.preventDefault()`', correct: true },
            { label: 'L’attribut `required`' },
            { label: 'Un `return` à la fin' },
          ],
        },
        {
          question: 'Quel code écoute l’envoi du formulaire ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`formulaire.addEventListener("submit", envoyer);`', correct: true },
            { label: '`bouton.addEventListener("submit", envoyer);`' },
            { label: '`formulaire.addEventListener("send", envoyer);`' },
          ],
        },
        {
          question: 'Le visiteur tape « 3 » dans un champ. Que vaut `champ.value + 1` ?',
          explanation: 'Relis la dernière étape.',
          options: [{ label: '`"31"`', correct: true }, { label: '`4`' }, { label: '`NaN`' }],
        },
        {
          question: 'Les vérifications faites dans le navigateur suffisent-elles ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Non, le serveur doit vérifier à nouveau', correct: true },
            { label: 'Oui, toujours' },
            { label: 'Oui, avec `preventDefault`' },
          ],
        },
      ],
    },

    // 9
    {
      slug: 'separer-la-logique-et-l-affichage',
      kind: 'lecon',
      title: 'Séparer la logique et l’affichage',
      steps: [
        {
          type: 'explication',
          content:
            'Un bon programme sépare deux choses. La **logique** : calculer, filtrer, vérifier, avec des fonctions qui reçoivent des valeurs et **renvoient** un résultat, sans toucher à la page. L’**affichage** : lire la page et la mettre à jour.',
        },
        {
          type: 'exemple',
          content: 'La logique : aucune page ici.',
          code: `function totalPanier(panier) {
  let total = 0;
  for (const ligne of panier) {
    total += ligne.prix * ligne.quantite;
  }
  return total;
}`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content: 'L’affichage : il relie la logique à la page.',
          code: `function afficherTotal(panier) {
  const zone = document.querySelector("#total");
  zone.textContent = totalPanier(panier) + " FC";
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Les avantages : la logique se vérifie toute seule, sans navigateur (c’est ce que font les exercices de Yekola) ; elle se réutilise ailleurs ; et une erreur se trouve plus vite, car chaque fonction fait une seule chose.',
        },
        {
          type: 'explication',
          content:
            'Une fonction de logique ne modifie pas ce qu’elle reçoit : elle **renvoie** une nouvelle valeur. Par exemple, ajouter un produit renvoie un **nouveau** panier, `[...panier, produit]`, au lieu de faire `panier.push(produit)`.',
        },
      ],
      quiz: [
        {
          question: 'Laquelle de ces fonctions fait seulement de la logique ?',
          explanation: 'Relis la première étape.',
          options: [
            {
              label: '`function prixTtc(prix) { return prix + (prix * 16) / 100; }`',
              correct: true,
            },
            {
              label: '`function afficher(p) { document.querySelector("#p").textContent = p; }`',
            },
            { label: '`function cacher(menu) { menu.classList.add("cache"); }`' },
          ],
        },
        {
          question:
            'Complète pour renvoyer un nouveau panier sans modifier l’ancien : `return [___panier, produit];`',
          explanation: 'Relis la dernière étape.',
          options: [{ label: '`...`', correct: true }, { label: '`..`' }, { label: '`+`' }],
        },
        {
          question:
            'Quel problème pose `function ajouter(panier, produit) { panier.push(produit); return panier; }` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label: 'Elle modifie le panier reçu, au lieu d’en renvoyer un nouveau',
              correct: true,
            },
            { label: 'Elle ne renvoie rien' },
            { label: '`push` n’existe pas' },
          ],
        },
        {
          question: 'Pourquoi séparer la logique de l’affichage ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label: 'La logique se vérifie sans navigateur, et se réutilise',
              correct: true,
            },
            { label: 'Le code est plus joli' },
            { label: 'C’est obligatoire en JavaScript' },
          ],
        },
        {
          question:
            'Avec `totalPanier` de la deuxième étape, que renvoie `totalPanier([{ prix: 5000, quantite: 2 }])` ?',
          explanation: 'Relis la deuxième étape.',
          options: [{ label: '`10000`', correct: true }, { label: '`5000`' }, { label: '`2`' }],
        },
      ],
    },

    // 10
    {
      slug: 'garder-des-donnees',
      kind: 'lecon',
      title: 'Garder des données : JSON et localStorage',
      steps: [
        {
          type: 'explication',
          content:
            'Le **JSON** est un format de texte pour échanger des données. Il ressemble aux objets JavaScript, et les serveurs et applications l’utilisent partout.',
        },
        {
          type: 'exemple',
          content:
            '`JSON.stringify` transforme une valeur en texte JSON : la console affiche `[{"nom":"Wax","quantite":2}]`. En JSON, les noms des propriétés sont entre guillemets doubles.',
          code: `const panier = [{ nom: "Wax", quantite: 2 }];
const texte = JSON.stringify(panier);
console.log(texte);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            '`JSON.parse` fait l’inverse : il transforme le texte JSON en valeur JavaScript. La console affiche « Wax ». Un texte JSON mal écrit provoque une `SyntaxError` : entoure-le d’un `try…catch`.',
          code: `const retour = JSON.parse(texte);
console.log(retour[0].nom);`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            '`localStorage` garde des données dans le navigateur du visiteur, même après la fermeture de la page. Il ne stocke que du **texte** : on y range du JSON. `getItem` renvoie `null` si rien n’est enregistré.',
          code: `localStorage.setItem("panier", JSON.stringify(panier));
const sauvegarde = localStorage.getItem("panier");`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            '`localStorage` reste sur **cet appareil** et dans ce navigateur seulement, et le visiteur peut l’effacer. N’y range jamais de mot de passe ni de donnée sensible : tout script de la page peut le lire.',
        },
      ],
      quiz: [
        {
          question: 'Complète pour transformer le panier en texte JSON : `JSON.___(panier)`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`stringify`', correct: true },
            { label: '`parse`' },
            { label: '`toText`' },
          ],
        },
        {
          question: 'Que donne `JSON.stringify({ prix: 5000 })` ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: 'Le texte `{"prix":5000}`', correct: true },
            { label: 'L’objet `{ prix: 5000 }`' },
            { label: 'Le nombre `5000`' },
          ],
        },
        {
          question:
            'Après `localStorage.setItem("panier", panier)`, `getItem` ne rend pas le tableau. Pourquoi ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label:
                '`localStorage` ne garde que du texte : il faut `JSON.stringify`, puis `JSON.parse` à la lecture',
              correct: true,
            },
            { label: '`setItem` n’existe pas' },
            { label: 'Le panier est trop grand' },
          ],
        },
        {
          question: 'Que renvoie `localStorage.getItem("inconnu")` si rien n’est enregistré ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`null`', correct: true },
            { label: '`undefined`' },
            { label: '`""`' },
          ],
        },
        {
          question: 'Peut-on ranger un mot de passe dans `localStorage` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Non : tout script de la page peut le lire', correct: true },
            { label: 'Oui, c’est fait pour ça' },
            { label: 'Oui, s’il est en JSON' },
          ],
        },
      ],
    },

    // 11
    {
      slug: 'plus-tard-settimeout',
      kind: 'lecon',
      title: 'Plus tard : setTimeout',
      steps: [
        {
          type: 'explication',
          content:
            'Certaines actions doivent attendre : afficher un message pendant 3 secondes, réessayer plus tard. `setTimeout` appelle une fonction **après** un délai, donné en millisecondes.',
        },
        {
          type: 'exemple',
          content:
            'Ordre d’affichage : « Commande envoyée », « Fin du script », puis, environ 2 secondes plus tard, « Merci pour ton achat ! ». Le script **n’attend pas** : il continue, et la fonction s’exécute plus tard.',
          code: `console.log("Commande envoyée");
setTimeout(() => {
  console.log("Merci pour ton achat !");
}, 2000);
console.log("Fin du script");`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'La fonction donnée à `setTimeout` s’appelle une **fonction de rappel** (*callback*) : on la donne maintenant, et le navigateur la rappelle plus tard. C’est le même principe qu’avec `addEventListener`.',
        },
        {
          type: 'explication',
          content:
            'Même avec un délai de `0`, la fonction passe **après** le code en cours. JavaScript fait une chose à la fois : il termine ce qu’il fait, puis s’occupe des fonctions en attente.',
        },
        {
          type: 'explication',
          content:
            '`setTimeout` renvoie un numéro, et `clearTimeout(numero)` annule l’appel s’il n’a pas encore eu lieu. Remarque : `setTimeout` n’existe pas dans le bac à sable des exercices de Yekola ; on l’étudie ici en lecture.',
        },
      ],
      quiz: [
        {
          question:
            'Dans quel ordre s’affichent A, B et C ? `console.log("A"); setTimeout(() => console.log("B"), 0); console.log("C");`',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'A, C, puis B', correct: true },
            { label: 'A, B, puis C' },
            { label: 'B, A, puis C' },
          ],
        },
        {
          question: 'Complète pour attendre 3 secondes : `setTimeout(afficher, ___);`',
          explanation: 'Relis la première étape : dans quelle unité est le délai ?',
          options: [{ label: '`3000`', correct: true }, { label: '`3`' }, { label: '`"3s"`' }],
        },
        {
          question:
            'Kevin écrit `setTimeout(afficher(), 1000);` et le message s’affiche tout de suite. Pourquoi ?',
          explanation: 'Relis la troisième étape.',
          options: [
            {
              label:
                'Les parenthèses appellent la fonction tout de suite, au lieu de la donner à `setTimeout`',
              correct: true,
            },
            { label: 'Le délai est trop court' },
            { label: '`setTimeout` n’existe pas' },
          ],
        },
        {
          question:
            'Comment s’appelle une fonction donnée maintenant pour être appelée plus tard ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Une fonction de rappel (callback)', correct: true },
            { label: 'Un constructeur' },
            { label: 'Une boucle' },
          ],
        },
        {
          question: 'Que fait `clearTimeout` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Il annule un appel prévu par `setTimeout`', correct: true },
            { label: 'Il efface la console' },
            { label: 'Il arrête tout le script' },
          ],
        },
      ],
    },

    // 12
    {
      slug: 'les-promesses',
      kind: 'lecon',
      title: 'Les promesses',
      steps: [
        {
          type: 'explication',
          content:
            'Une **promesse** (`Promise`) représente un résultat qui arrivera **plus tard** : la réponse d’un serveur, un fichier qui se charge. Elle est d’abord **en attente**, puis **tenue** (avec une valeur) ou **rompue** (avec une erreur).',
        },
        {
          type: 'exemple',
          content:
            '`then` donne la fonction à appeler quand la promesse est tenue, avec sa valeur. La console affiche « Chargement… », puis « 2 produits » : le code de `then` s’exécute **après** le code en cours.',
          code: `const promesse = Promise.resolve(["Wax", "Java"]);
promesse.then((produits) => {
  console.log(produits.length + " produits");
});
console.log("Chargement…");`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'Chaque `then` renvoie une nouvelle promesse : on peut les **enchaîner**, et ce que renvoie un `then` devient la valeur du suivant. `catch` attrape une erreur survenue n’importe où dans la chaîne. Ici, la console affiche « Wax ».',
          code: `Promise.resolve(["Wax", "Java"])
  .then((produits) => produits[0])
  .then((premier) => console.log(premier))
  .catch((erreur) => console.log("Erreur : " + erreur.message));`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            '`Promise.resolve(valeur)` crée une promesse déjà tenue, et `Promise.reject(erreur)` une promesse rompue. En pratique, les promesses viennent surtout de fonctions comme `fetch`, que tu verras bientôt.',
        },
        {
          type: 'explication',
          content:
            'Une erreur fréquente : utiliser la valeur **avant** qu’elle arrive. Une promesse n’est pas sa valeur : la ranger dans une variable donne la promesse elle-même, pas le tableau. Il faut passer par `then`, ou par `await` (dans la prochaine leçon).',
        },
      ],
      quiz: [
        {
          question:
            'Dans quel ordre s’affichent les lettres ? `Promise.resolve(1).then(() => console.log("B")); console.log("A");`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: 'A, puis B', correct: true },
            { label: 'B, puis A' },
            { label: 'Seulement B' },
          ],
        },
        {
          question:
            'Complète pour attraper une erreur dans la chaîne : `promesse.then(afficher).___((e) => console.log(e.message));`',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '`catch`', correct: true }, { label: '`error`' }, { label: '`else`' }],
        },
        {
          question:
            'Qu’affiche `Promise.resolve(5).then((n) => n * 2).then((n) => console.log(n));` ?',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '`10`', correct: true }, { label: '`5`' }, { label: 'Une promesse' }],
        },
        {
          question:
            '`chargerProduits()` renvoie une promesse. Pourquoi `const produits = chargerProduits(); console.log(produits.length);` affiche-t-il `undefined` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label: '`produits` est la promesse, pas le tableau : il faut passer par `then`',
              correct: true,
            },
            { label: '`length` n’existe pas pour les tableaux' },
            { label: 'Il manque un `return`' },
          ],
        },
        {
          question: 'Quels sont les trois états d’une promesse ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'En attente, tenue, rompue', correct: true },
            { label: 'Vraie, fausse, nulle' },
            { label: 'Début, milieu, fin' },
          ],
        },
      ],
    },

    // 13
    {
      slug: 'async-et-await',
      kind: 'lecon',
      title: 'async et await',
      steps: [
        {
          type: 'explication',
          content:
            '`async` et `await` permettent d’écrire du code avec des promesses **comme du code normal**, de haut en bas, sans enchaîner les `then`.',
        },
        {
          type: 'exemple',
          content:
            '`await` attend que la promesse soit tenue, et donne sa valeur. Il s’utilise dans une fonction marquée `async`. La console affiche « 2 produits ».',
          code: `const chargerProduits = () => Promise.resolve(["Wax", "Java"]);
async function afficherProduits() {
  const produits = await chargerProduits();
  console.log(produits.length + " produits");
}
afficherProduits();`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Une fonction `async` renvoie **toujours une promesse**. Même si elle fait `return 5`, celui qui l’appelle reçoit une promesse de 5 : il doit utiliser `await` ou `then` pour obtenir la valeur.',
        },
        {
          type: 'exemple',
          content:
            'Si la promesse est rompue, `await` lance l’erreur : on l’attrape avec `try…catch`, comme une erreur normale.',
          code: `async function charger() {
  try {
    const produits = await chargerProduits();
    console.log(produits.length + " produits");
  } catch (erreur) {
    console.log("Impossible de charger les produits");
  }
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            '`await` met en pause **cette fonction** seulement, pas toute la page : le reste du code continue pendant l’attente. C’est pourquoi un `console.log` placé après l’appel de la fonction peut s’afficher avant.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour attendre la promesse : `const produits = ___ chargerProduits();`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`await`', correct: true },
            { label: '`async`' },
            { label: '`then`' },
            { label: '`wait`' },
          ],
        },
        {
          question:
            'Pourquoi ce code provoque-t-il une erreur ? `function f() { const p = await chargerProduits(); }`',
          explanation: 'Relis la deuxième étape.',
          options: [
            {
              label: '`await` s’utilise dans une fonction marquée `async`',
              correct: true,
            },
            { label: 'Il manque `then`' },
            { label: '`const` est interdit avec `await`' },
          ],
        },
        {
          question: 'Avec `async function f() { return 5; }`, que renvoie `f()` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Une promesse de 5', correct: true },
            { label: 'Le nombre 5' },
            { label: '`undefined`' },
          ],
        },
        {
          question: 'Comment attraper l’erreur d’une promesse rompue avec `await` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label: '`try { … await … } catch (erreur) { … }`',
              correct: true,
            },
            { label: '`if (await) { … }`' },
            { label: '`await.catch()`' },
          ],
        },
        {
          question: 'Pendant un `await`, toute la page est-elle bloquée ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Non, seule cette fonction attend', correct: true },
            { label: 'Oui, tout s’arrête' },
            { label: 'Oui, mais seulement sur téléphone' },
          ],
        },
      ],
    },

    // 14
    {
      slug: 'demander-des-donnees-au-serveur',
      kind: 'lecon',
      title: 'Demander des données au serveur : fetch',
      steps: [
        {
          type: 'explication',
          content:
            '`fetch(adresse)` demande des données à un serveur, par Internet. Il renvoie une **promesse** de **réponse**, car le réseau prend du temps, surtout avec une connexion lente.',
        },
        {
          type: 'exemple',
          content:
            'Deux étapes : `fetch` attend la réponse du serveur, puis `reponse.json()` lit son contenu JSON et le transforme en valeur JavaScript. Les deux renvoient une promesse : il faut deux `await`.',
          code: `async function chargerProduits() {
  const reponse = await fetch("/api/produits");
  const produits = await reponse.json();
  return produits;
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Attention : la promesse de `fetch` est rompue surtout en cas de problème **réseau** (pas de connexion, par exemple). Une réponse d’erreur du serveur, comme `404` (introuvable) ou `500`, arrive normalement : vérifie `reponse.ok`, qui vaut `true` seulement pour une réussite (codes 200 à 299).',
        },
        {
          type: 'exemple',
          content:
            'On lance une erreur quand le serveur répond par une erreur. `reponse.status` donne le code de la réponse :',
          code: `async function chargerProduits() {
  const reponse = await fetch("/api/produits");
  if (!reponse.ok) {
    throw new Error("Erreur du serveur : " + reponse.status);
  }
  return reponse.json();
}`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Avec une connexion lente ou coupée, prévois toujours l’échec : un message clair (« Pas de connexion, réessaie ») et un bouton pour réessayer. Ne laisse jamais la page vide, sans explication.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour lire le contenu JSON de la réponse : `const produits = await reponse.___();`',
          explanation: 'Relis la deuxième étape.',
          options: [{ label: '`json`', correct: true }, { label: '`parse`' }, { label: '`data`' }],
        },
        {
          question:
            'Pourquoi `const produits = fetch("/api/produits"); console.log(produits.length);` ne marche-t-il pas ?',
          explanation: 'Relis la première et la deuxième étape.',
          options: [
            {
              label: '`fetch` renvoie une promesse : il faut `await`, puis lire `reponse.json()`',
              correct: true,
            },
            { label: '`fetch` n’existe pas dans le navigateur' },
            { label: 'L’adresse doit commencer par `www`' },
          ],
        },
        {
          question:
            'Le serveur répond avec le code `404`. La promesse de `fetch` est-elle rompue ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Non : il faut vérifier `reponse.ok`', correct: true },
            { label: 'Oui, toujours' },
            { label: 'Seulement sur téléphone' },
          ],
        },
        {
          question: 'Que vaut `reponse.ok` pour une réponse avec le code `200` ?',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '`true`', correct: true }, { label: '`false`' }, { label: '`200`' }],
        },
        {
          question: 'Que faire quand le chargement échoue ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label: 'Afficher un message clair, et proposer de réessayer',
              correct: true,
            },
            { label: 'Ne rien afficher' },
            { label: 'Recharger la page sans arrêt' },
          ],
        },
      ],
    },

    // 15
    {
      slug: 'les-classes',
      kind: 'lecon',
      title: 'Les classes',
      steps: [
        {
          type: 'explication',
          content:
            'Une **classe** est un modèle pour créer des objets qui ont la même forme et les mêmes **méthodes** (des fonctions rangées dans l’objet).',
        },
        {
          type: 'exemple',
          content:
            'Le `constructor` prépare chaque nouvel objet, et `this` désigne l’objet en cours de création. `prixTtc` est une méthode.',
          code: `class Produit {
  constructor(nom, prix) {
    this.nom = nom;
    this.prix = prix;
  }
  prixTtc() {
    return this.prix + (this.prix * 16) / 100;
  }
}`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            '`new` crée un objet à partir de la classe, en appelant son `constructor`. La console affiche « Wax hollandais », puis `29000`.',
          code: `const wax = new Produit("Wax hollandais", 25000);
console.log(wax.nom);
console.log(wax.prixTtc());`,
          codeLanguage: 'js',
        },
        {
          type: 'explication',
          content:
            'Les noms de classes commencent par une **majuscule** (`Produit`, `Panier`), pour les distinguer des fonctions et des variables. Appeler une classe sans `new` provoque une `TypeError`.',
        },
        {
          type: 'explication',
          content:
            'Les classes regroupent des données et les fonctions qui vont avec. Mais un simple objet et quelques fonctions suffisent souvent : crée une classe seulement si elle simplifie vraiment ton code.',
        },
      ],
      quiz: [
        {
          question: 'Complète pour créer un produit : `const java = ___ Produit("Java", 15000);`',
          explanation: 'Relis la troisième étape.',
          options: [{ label: '`new`', correct: true }, { label: '`create`' }, { label: '`class`' }],
        },
        {
          question:
            'Avec la classe de la deuxième étape, que vaut `new Produit("Java", 15000).nom` ?',
          explanation: 'Relis la deuxième et la troisième étape.',
          options: [
            { label: '`"Java"`', correct: true },
            { label: '`15000`' },
            { label: '`undefined`' },
          ],
        },
        {
          question: 'Pourquoi `const p = Produit("Wax", 25000);` provoque-t-il une erreur ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Il manque `new`', correct: true },
            { label: 'Le `constructor` est mal écrit' },
            { label: 'Le prix doit être un texte' },
          ],
        },
        {
          question: 'Que désigne `this` dans le `constructor` ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: 'L’objet en cours de création', correct: true },
            { label: 'La classe elle-même' },
            { label: 'La page' },
          ],
        },
        {
          question: 'Quel nom de classe suit l’habitude ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`Panier`', correct: true },
            { label: '`panier`' },
            { label: '`panier_classe`' },
          ],
        },
      ],
    },

    // 16
    {
      slug: 'recapitulatif',
      kind: 'lecon',
      title: 'Récapitulatif : un panier en ligne',
      steps: [
        {
          type: 'explication',
          content:
            'Récapitulons avec un petit panier en ligne : la logique d’un côté, l’affichage de l’autre.',
        },
        {
          type: 'exemple',
          content: 'La logique, sans page :',
          code: `function ajouterAuPanier(panier, produit) { return [...panier, produit]; }
function totalPanier(panier) {
  let total = 0;
  for (const p of panier) {
    total += p.prix;
  }
  return total;
}`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content: 'Le HTML :',
          code: `<button id="ajouter" type="button">Ajouter le wax</button>
<p id="total">0 FC</p>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content:
            'L’affichage : à chaque clic, on calcule un nouveau panier, puis on met le total à jour.',
          code: `let panier = [];
const wax = { nom: "Wax", prix: 25000 };
const total = document.querySelector("#total");
document.querySelector("#ajouter").addEventListener("click", () => {
  panier = ajouterAuPanier(panier, wax);
  total.textContent = totalPanier(panier) + " FC";
});`,
          codeLanguage: 'js',
        },
        {
          type: 'exemple',
          content:
            'Le chargement des produits depuis le serveur. Après ce QCM, l’exercice te demandera d’écrire la logique d’un panier.',
          code: `async function chargerProduits() {
  const reponse = await fetch("/api/produits");
  if (!reponse.ok) {
    throw new Error("Erreur " + reponse.status);
  }
  return reponse.json();
}`,
          codeLanguage: 'js',
        },
      ],
      quiz: [
        {
          question:
            'Avec le code de la quatrième étape, qu’affiche `#total` après deux clics sur le bouton ?',
          explanation: 'Revois la leçon « Les événements ».',
          options: [
            { label: '« 50000 FC »', correct: true },
            { label: '« 25000 FC »' },
            { label: '« 0 FC »' },
          ],
        },
        {
          question: 'Complète pour changer le texte du total : `total.___ = "0 FC";`',
          explanation: 'Revois la leçon « Modifier le contenu ».',
          options: [
            { label: '`textContent`', correct: true },
            { label: '`value`' },
            { label: '`content`' },
          ],
        },
        {
          question:
            'Pourquoi `function ajouterAuPanier(panier, p) { panier.push(p); return panier; }` ne suit-elle pas les conseils du niveau ?',
          explanation: 'Revois la leçon « Séparer la logique et l’affichage ».',
          options: [
            {
              label: 'Elle modifie le panier reçu, au lieu d’en renvoyer un nouveau',
              correct: true,
            },
            { label: 'Elle ne renvoie rien' },
            { label: '`push` est interdit en JavaScript' },
          ],
        },
        {
          question: 'Quel code attend la réponse de `fetch` ?',
          explanation: 'Revois la leçon « Demander des données au serveur ».',
          options: [
            { label: '`const reponse = await fetch("/api/produits");`', correct: true },
            { label: '`const reponse = fetch.await("/api/produits");`' },
            { label: '`const reponse = then fetch("/api/produits");`' },
          ],
        },
        {
          question: 'Que faut-il vérifier après avoir reçu la réponse de `fetch` ?',
          explanation: 'Revois la leçon « Demander des données au serveur ».',
          options: [
            { label: '`reponse.ok`', correct: true },
            { label: '`reponse.length`' },
            { label: 'Rien du tout' },
          ],
        },
        {
          question:
            'Pourquoi écouter `submit` sur un formulaire plutôt que le clic de son bouton ?',
          explanation: 'Revois la leçon « Les formulaires en JavaScript ».',
          options: [
            { label: 'Il se déclenche aussi avec la touche Entrée', correct: true },
            { label: 'Le clic ne fonctionne pas sur un bouton' },
            { label: '`submit` est plus rapide' },
          ],
        },
      ],
    },
  ],

  exercise: {
    title: 'La logique du panier en ligne',
    instructions: `Le code de la page est déjà écrit : il appelle tes fonctions, par exemple \`panier = ajouterAuPanier(panier, produit);\` puis \`total.textContent = formaterPrix(totalPanier(panier));\` à chaque clic. Écris la **logique** du panier, sans toucher à la page :
- \`ajouterAuPanier(panier, produit)\` renvoie un **nouveau** panier : si le produit (même \`id\`) y est déjà, sa \`quantite\` augmente de 1 ; sinon, il est ajouté avec \`quantite: 1\`. Le panier reçu ne doit pas être modifié ;
- \`retirerDuPanier(panier, id)\` renvoie un nouveau panier sans le produit qui a cet \`id\` ;
- \`totalPanier(panier)\` renvoie la somme des \`prix × quantite\` (\`0\` pour un panier vide) ;
- \`formaterPrix(montant)\` renvoie par exemple \`"25000 FC"\` ;
- \`livraisonGratuite(total)\` renvoie \`true\` à partir de 50 000 FC, et \`false\` en dessous ;
- \`chargerProduits()\` est déjà écrite : grâce à \`then\` ou \`await\`, affiche exactement \`3 produits chargés\`, et rien d’autre.`,
    language: 'js',
    starterCode: `// Les produits de la boutique (le serveur est simulé)
function chargerProduits() {
  return Promise.resolve([
    { id: 1, nom: "Wax hollandais", prix: 25000 },
    { id: 2, nom: "Super wax", prix: 18000 },
    { id: 3, nom: "Pagne java", prix: 15000 },
  ]);
}

// Un panier de départ (ne le modifie pas)
const panierDeDepart = [{ id: 1, nom: "Wax hollandais", prix: 25000, quantite: 1 }];

// 1. Ajouter un produit : renvoie un nouveau panier
function ajouterAuPanier(panier, produit) {

}

// 2. Retirer un produit : renvoie un nouveau panier
function retirerDuPanier(panier, id) {

}

// 3. Le total du panier
function totalPanier(panier) {

}

// 4. Le prix affiché
function formaterPrix(montant) {

}

// 5. La livraison gratuite à partir de 50 000 FC
function livraisonGratuite(total) {

}

// Le code de la page utilise tes fonctions (déjà écrit)
const panierApres = ajouterAuPanier(panierDeDepart, { id: 1, nom: "Wax hollandais", prix: 25000 });

// 6. Afficher « 3 produits chargés » avec chargerProduits()

`,
    checks: [
      {
        label: 'Ajouter un produit à un panier vide lui donne `quantite: 1`',
        kind: 'js_function_returns',
        function: 'ajouterAuPanier',
        args: [[], { id: 2, nom: 'Super wax', prix: 18000 }],
        expected: [{ id: 2, nom: 'Super wax', prix: 18000, quantite: 1 }],
        hint: 'Revois la leçon « Déstructuration et décomposition » du niveau intermédiaire : `{ ...produit, quantite: 1 }`.',
      },
      {
        label: 'Ajouter un produit déjà présent augmente sa quantité',
        kind: 'js_function_returns',
        function: 'ajouterAuPanier',
        args: [[{ ...LIGNE_WAX, quantite: 1 }], LIGNE_WAX],
        expected: [{ ...LIGNE_WAX, quantite: 2 }],
        hint: 'Cherche d’abord si un produit du panier a le même `id`.',
      },
      {
        label: '`retirerDuPanier` enlève le produit qui a cet `id`',
        kind: 'js_function_returns',
        function: 'retirerDuPanier',
        args: [
          [
            { ...LIGNE_WAX, quantite: 1 },
            { ...LIGNE_JAVA, quantite: 2 },
          ],
          1,
        ],
        expected: [{ ...LIGNE_JAVA, quantite: 2 }],
        hint: 'Revois la leçon « Filtrer un tableau » du niveau intermédiaire.',
      },
      {
        label: 'Le total tient compte des quantités',
        kind: 'js_function_returns',
        function: 'totalPanier',
        args: [
          [
            { ...LIGNE_WAX, quantite: 1 },
            { ...LIGNE_JAVA, quantite: 2 },
          ],
        ],
        expected: 55000,
        hint: 'Revois la leçon « Séparer la logique et l’affichage » : `prix × quantite` pour chaque ligne.',
      },
      {
        label: 'Le total d’un panier vide vaut `0`',
        kind: 'js_function_returns',
        function: 'totalPanier',
        args: [[]],
        expected: 0,
      },
      {
        label: '`formaterPrix(25000)` renvoie `"25000 FC"`',
        kind: 'js_function_returns',
        function: 'formaterPrix',
        args: [25000],
        expected: '25000 FC',
        hint: 'Attention à l’espace entre le nombre et « FC ».',
      },
      {
        label: 'À 50 000 FC tout juste, la livraison est gratuite',
        kind: 'js_function_returns',
        function: 'livraisonGratuite',
        args: [50000],
        expected: true,
        hint: '« À partir de » inclut 50 000.',
      },
      {
        label: 'En dessous de 50 000 FC, la livraison est payante',
        kind: 'js_function_returns',
        function: 'livraisonGratuite',
        args: [49999],
        expected: false,
      },
      {
        label: 'Le panier de départ n’est pas modifié',
        kind: 'js_variable_equals',
        variable: 'panierDeDepart',
        expected: [{ ...LIGNE_WAX, quantite: 1 }],
        hint: 'Ne change pas les lignes du panier reçu : crée une nouvelle ligne avec `{ ...ligne, quantite: ligne.quantite + 1 }`.',
      },
      {
        label: 'Le programme affiche exactement « 3 produits chargés »',
        kind: 'js_console_output',
        lines: ['3 produits chargés'],
        hint: 'Revois la leçon « Les promesses » : la valeur arrive dans `then`. N’affiche rien d’autre.',
      },
    ],
    solution: `// Les produits de la boutique (le serveur est simulé)
function chargerProduits() {
  return Promise.resolve([
    { id: 1, nom: "Wax hollandais", prix: 25000 },
    { id: 2, nom: "Super wax", prix: 18000 },
    { id: 3, nom: "Pagne java", prix: 15000 },
  ]);
}

// Un panier de départ (ne le modifie pas)
const panierDeDepart = [{ id: 1, nom: "Wax hollandais", prix: 25000, quantite: 1 }];

// 1. Ajouter un produit : renvoie un nouveau panier
function ajouterAuPanier(panier, produit) {
  const nouveau = [];
  let trouve = false;
  for (const ligne of panier) {
    if (ligne.id === produit.id) {
      nouveau.push({ ...ligne, quantite: ligne.quantite + 1 });
      trouve = true;
    } else {
      nouveau.push(ligne);
    }
  }
  if (!trouve) {
    nouveau.push({ ...produit, quantite: 1 });
  }
  return nouveau;
}

// 2. Retirer un produit : renvoie un nouveau panier
function retirerDuPanier(panier, id) {
  return panier.filter((ligne) => ligne.id !== id);
}

// 3. Le total du panier
function totalPanier(panier) {
  let total = 0;
  for (const ligne of panier) {
    total += ligne.prix * ligne.quantite;
  }
  return total;
}

// 4. Le prix affiché
function formaterPrix(montant) {
  return montant + " FC";
}

// 5. La livraison gratuite à partir de 50 000 FC
function livraisonGratuite(total) {
  return total >= 50000;
}

// Le code de la page utilise tes fonctions (déjà écrit)
const panierApres = ajouterAuPanier(panierDeDepart, { id: 1, nom: "Wax hollandais", prix: 25000 });

// 6. Afficher « 3 produits chargés » avec chargerProduits()
chargerProduits().then((produits) => {
  console.log(produits.length + " produits chargés");
});
`,
  },
})
