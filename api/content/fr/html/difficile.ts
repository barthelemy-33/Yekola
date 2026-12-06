import { defineLevel } from '#services/content/define'

/**
 * Cours HTML, niveau difficile : HTML sémantique, accessibilité, téléphone.
 * Fil rouge des exemples : le site d'une école et celui d'une paroisse.
 */
export default defineLevel({
  title: 'Des pages sémantiques et accessibles',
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
            'Avant le dernier niveau, révisons l’essentiel : les tableaux, les formulaires et les conteneurs.',
        },
        {
          type: 'exemple',
          content: 'Un tableau avec sa ligne d’en-tête :',
          code: `<table>
  <tr><th>Classe</th><th>Élèves</th></tr>
  <tr><td>6e A</td><td>42</td></tr>
</table>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content: 'Un formulaire avec un champ obligatoire, son label et un bouton :',
          code: `<form action="/contact" method="post">
  <label for="email">Ton e-mail</label>
  <input type="email" id="email" name="email" required>
  <button type="submit">Envoyer</button>
</form>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content: 'Un conteneur `<div>` avec une classe :',
          code: `<div class="annonce">
  <h2>Kermesse de l’école</h2>
  <p>Samedi, de 9 h à 16 h.</p>
</div>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Dans ce dernier niveau, tu vas donner du **sens** à la structure de tes pages, les rendre **accessibles** à tous, les préparer pour le **téléphone**, et les relier à CSS et à JavaScript.',
        },
      ],
      quiz: [
        {
          question:
            'Complète la ligne d’en-tête : `<tr><___>Classe</___><___>Élèves</___></tr>` (la même balise partout)',
          explanation: 'Revois la leçon « Les en-têtes de tableau » du niveau intermédiaire.',
          options: [
            { label: '`th`', correct: true },
            { label: '`td`' },
            { label: '`thead`' },
            { label: '`tr`' },
          ],
        },
        {
          question:
            'Pourquoi ce label n’est-il pas relié au champ ? `<label for="mail">E-mail</label><input type="email" id="email" name="email">`',
          explanation: 'Revois la leçon « Les champs de texte et les labels ».',
          options: [
            { label: 'La valeur de `for` et celle de `id` sont différentes', correct: true },
            { label: 'Il manque `required`' },
            { label: 'Le label doit être après le champ' },
          ],
        },
        {
          question: 'Quel code crée un champ e-mail obligatoire ?',
          explanation: 'Revois la leçon « Aider le visiteur à bien remplir ».',
          options: [
            { label: '`<input type="email" name="email" required>`', correct: true },
            { label: '`<input type="email" name="email" placeholder="required">`' },
            { label: '`<input type="required" name="email">`' },
          ],
        },
        {
          question: 'Plusieurs annonces doivent avoir le même style. Quel attribut leur donner ?',
          explanation: 'Revois la leçon « Classes et identifiants ».',
          options: [{ label: '`class`', correct: true }, { label: '`id`' }, { label: '`name`' }],
        },
        {
          question: 'Avec quelle méthode les données ne s’affichent-elles pas dans l’adresse ?',
          explanation: 'Revois la leçon « Les formulaires ».',
          options: [{ label: '`post`', correct: true }, { label: '`get`' }],
        },
      ],
    },

    // 2
    {
      slug: 'html-semantique',
      kind: 'lecon',
      title: 'Le HTML sémantique',
      steps: [
        {
          type: 'explication',
          content:
            '**Sémantique** veut dire « qui a un sens ». Une balise sémantique dit **ce qu’est** son contenu : un en-tête, un menu, un article. Un `<div>`, lui, ne dit rien de son contenu.',
        },
        {
          type: 'explication',
          content:
            'Pourquoi est-ce utile ? Les lecteurs d’écran s’en servent pour aller directement au contenu principal ou au menu. Les moteurs de recherche comprennent mieux la page. Et ton code devient plus facile à lire.',
        },
        {
          type: 'exemple',
          content: 'Les trois grandes parties d’une page :',
          code: `<body>
  <header>…</header>
  <main>…</main>
  <footer>…</footer>
</body>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`<header>` est l’**en-tête** : le logo, le nom du site, souvent le menu. `<footer>` est le **pied de page** : l’adresse, le téléphone, les informations légales. `<main>` contient le **contenu principal**, celui qui change d’une page à l’autre.',
        },
        {
          type: 'explication',
          content:
            'Une page n’a qu’**un seul** `<main>` visible. Il ne se place pas à l’intérieur d’un `<header>` ni d’un `<footer>`.',
        },
        {
          type: 'exemple',
          content: 'Une petite page sémantique :',
          code: `<header>
  <h1>Complexe scolaire Les Étoiles</h1>
</header>
<main>
  <p>Bienvenue sur le site de l’école.</p>
</main>
<footer>
  <p>Bandalungwa, Kinshasa</p>
</footer>`,
          codeLanguage: 'html',
        },
      ],
      quiz: [
        {
          question: 'Quel code donne le plus de sens à l’en-tête de la page ?',
          explanation:
            'Relis la quatrième étape. Attention : une des balises proposées a été vue au tout début du cours, avec un autre rôle.',
          options: [
            { label: '`<header><h1>Paroisse Saint-Joseph</h1></header>`', correct: true },
            { label: '`<div><h1>Paroisse Saint-Joseph</h1></div>`' },
            { label: '`<head><h1>Paroisse Saint-Joseph</h1></head>`' },
          ],
        },
        {
          question:
            'Complète pour entourer le contenu principal : `<body><header>…</header><___>…</___><footer>…</footer></body>` (la même balise deux fois)',
          explanation: 'Relis la quatrième étape : elle présente les trois grandes parties.',
          options: [
            { label: '`main`', correct: true },
            { label: '`body`' },
            { label: '`div`' },
            { label: '`head`' },
          ],
        },
        {
          question:
            'Où est l’erreur dans `<header><h1>École</h1><main><p>Bienvenue</p></main></header>` ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: '`<main>` est placé dans le `<header>`', correct: true },
            { label: 'Il manque un `<footer>`' },
            { label: '`<h1>` ne peut pas être dans un `<header>`' },
          ],
        },
        {
          question: 'Que veut dire « sémantique » ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Qui a un sens', correct: true },
            { label: 'Qui est joli' },
            { label: 'Qui charge vite' },
          ],
        },
        {
          question: 'Combien de `<main>` visibles peut-il y avoir dans une page ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: 'Un seul', correct: true },
            { label: 'Un par section' },
            { label: 'Autant qu’on veut' },
          ],
        },
        {
          question: 'À qui le HTML sémantique est-il utile ?',
          explanation: 'La deuxième étape cite plusieurs usages.',
          options: [
            {
              label: 'Aux lecteurs d’écran, aux moteurs de recherche et à ceux qui lisent le code',
              correct: true,
            },
            { label: 'Seulement au navigateur, pour aller plus vite' },
            { label: 'À personne, c’est de la décoration' },
          ],
        },
      ],
    },

    // 3
    {
      slug: 'menus-de-navigation',
      kind: 'lecon',
      title: 'Les menus de navigation',
      steps: [
        {
          type: 'explication',
          content:
            '`<nav>` entoure les **liens principaux** du site : le menu. Un lecteur d’écran peut l’annoncer, et permettre d’y aller directement.',
        },
        {
          type: 'exemple',
          content: 'Le menu du site de l’école :',
          code: `<nav>
  <ul>
    <li><a href="index.html">Accueil</a></li>
    <li><a href="classes.html">Nos classes</a></li>
    <li><a href="contact.html">Contact</a></li>
  </ul>
</nav>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'On range souvent les liens dans une liste `<ul>` : un menu est une liste de pages, et un lecteur d’écran annonce combien elle en contient. CSS mettra ensuite les liens côte à côte.',
        },
        {
          type: 'explication',
          content:
            '`<nav>` est réservé aux **groupes de liens importants** : le menu principal, un sommaire. Un lien isolé dans un paragraphe n’en a pas besoin. Le menu principal se place souvent dans le `<header>`.',
        },
        {
          type: 'explication',
          content:
            'Une page peut avoir plusieurs `<nav>` : par exemple le menu principal en haut, et un sommaire plus bas.',
        },
      ],
      quiz: [
        {
          question: 'Quel code crée le menu principal du site ?',
          explanation: 'Relis l’exemple de la deuxième étape.',
          options: [
            {
              label: '`<nav><ul><li><a href="index.html">Accueil</a></li></ul></nav>`',
              correct: true,
            },
            { label: '`<nav href="index.html">Accueil</nav>`' },
            { label: '`<ul><nav>Accueil</nav></ul>`' },
          ],
        },
        {
          question:
            'Où est le problème dans `<nav><ul><a href="index.html">Accueil</a></ul></nav>` ?',
          explanation:
            'Souviens-toi de la leçon « Les listes à puces » : ce qu’un `<ul>` peut contenir.',
          options: [
            { label: 'Le lien n’est pas dans un `<li>`', correct: true },
            { label: '`<nav>` ne peut pas contenir de liste' },
            { label: 'Il manque `target="_blank"`' },
          ],
        },
        {
          question:
            'Complète pour que le menu ait du sens : `<header><h1>Paroisse Saint-Joseph</h1><___><ul>…</ul></___></header>` (la même balise deux fois)',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`nav`', correct: true },
            { label: '`div`' },
            { label: '`main`' },
            { label: '`footer`' },
          ],
        },
        {
          question: 'Faut-il un `<nav>` pour un seul lien au milieu d’un paragraphe ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Non', correct: true },
            { label: 'Oui, toujours' },
            { label: 'Oui, sinon le lien ne fonctionne pas' },
          ],
        },
        {
          question: 'Pourquoi range-t-on souvent les liens du menu dans une liste ?',
          explanation: 'Relis la troisième étape.',
          options: [
            {
              label: 'Un menu est une liste de pages, et le lecteur d’écran annonce leur nombre',
              correct: true,
            },
            { label: '`<nav>` ne fonctionne qu’avec une liste' },
            { label: 'Pour que les liens s’ouvrent dans un nouvel onglet' },
          ],
        },
      ],
    },

    // 4
    {
      slug: 'sections-et-articles',
      kind: 'lecon',
      title: 'Sections et articles',
      steps: [
        {
          type: 'explication',
          content:
            '`<section>` regroupe une **partie** de la page sur un même thème : « Nos classes », « Nos activités ». Une section a presque toujours un **titre**.',
        },
        {
          type: 'explication',
          content:
            '`<article>` entoure un contenu **complet en lui-même**, qu’on pourrait lire seul ou partager : une actualité, un article de blog, un commentaire.',
        },
        {
          type: 'exemple',
          content: 'Le journal de l’école : une section qui contient un article.',
          code: `<section>
  <h2>Actualités</h2>
  <article>
    <h3>Kermesse de fin d’année</h3>
    <p>Rendez-vous samedi dans la cour de l’école.</p>
  </article>
</section>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Comment choisir ? Pose-toi la question : « Ce contenu aurait-il du sens tout seul, sur une autre page ? » Si oui, `<article>`. Si c’est une partie de la page avec un thème, `<section>`. Si c’est seulement pour la mise en forme, `<div>`.',
        },
        {
          type: 'explication',
          content:
            'Les sections et les articles se placent en général dans le `<main>`. Un article peut contenir des sections, et une section peut contenir des articles.',
        },
      ],
      quiz: [
        {
          question: 'Quel code convient à une actualité complète, qu’on pourrait partager seule ?',
          explanation: 'Pose-toi la question de la quatrième étape.',
          options: [
            {
              label: '`<article><h3>Résultats de l’Exetat</h3><p>…</p></article>`',
              correct: true,
            },
            { label: '`<span><h3>Résultats de l’Exetat</h3><p>…</p></span>`' },
            { label: '`<nav><h3>Résultats de l’Exetat</h3><p>…</p></nav>`' },
          ],
        },
        {
          question:
            'Que manque-t-il à cette section ? `<section><p>De la 1re à la 6e primaire.</p></section>`',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Un titre', correct: true },
            { label: 'Un `<article>`' },
            { label: 'Un lien' },
          ],
        },
        {
          question:
            'Complète la partie « Nos activités » : `<___><h2>Nos activités</h2><p>Football, chorale, théâtre.</p></___>` (la même balise deux fois)',
          explanation: 'Relis la première étape, puis la question de la quatrième.',
          options: [
            { label: '`section`', correct: true },
            { label: '`nav`' },
            { label: '`header`' },
            { label: '`span`' },
          ],
        },
        {
          question: 'Quelle balise pour regrouper des éléments seulement pour la mise en forme ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`<div>`', correct: true },
            { label: '`<section>`' },
            { label: '`<article>`' },
          ],
        },
        {
          question: 'Un article peut-il contenir des sections ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Oui', correct: true },
            { label: 'Non' },
            { label: 'Seulement dans un `<footer>`' },
          ],
        },
      ],
    },

    // 5
    {
      slug: 'complements-et-illustrations',
      kind: 'lecon',
      title: 'Compléments et illustrations',
      steps: [
        {
          type: 'explication',
          content:
            '`<aside>` contient un contenu **à côté** du sujet principal : un encadré « Le saviez-vous ? », des liens utiles. On peut le retirer sans que le contenu principal perde son sens.',
        },
        {
          type: 'exemple',
          content: 'Un encadré :',
          code: `<aside>
  <h2>Le saviez-vous ?</h2>
  <p>L’école a ouvert ses portes en 1998.</p>
</aside>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`<figure>` entoure une **illustration** liée au texte : une image, un schéma, un tableau, un extrait de code. `<figcaption>` lui donne une **légende**.',
        },
        {
          type: 'exemple',
          content: 'Une photo et sa légende :',
          code: `<figure>
  <img src="chorale.jpg" alt="La chorale de l’école chante en uniforme bleu">
  <figcaption>La chorale, à la fête de fin d’année.</figcaption>
</figure>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'La légende et le texte `alt` n’ont pas le même rôle : `alt` **remplace** l’image pour qui ne la voit pas ; la légende **s’affiche** pour tout le monde et commente l’image. Évite qu’ils répètent la même phrase.',
        },
        {
          type: 'explication',
          content:
            'Il n’y a qu’**un seul** `<figcaption>` par `<figure>`, placé en **premier** ou en **dernier**, jamais au milieu.',
        },
      ],
      quiz: [
        {
          question: 'Quel code ajoute une légende à la photo de la chorale ?',
          explanation: 'Relis l’exemple de la quatrième étape.',
          options: [
            {
              label:
                '`<figure><img src="chorale.jpg" alt="La chorale en uniforme"><figcaption>La chorale en concert</figcaption></figure>`',
              correct: true,
            },
            {
              label:
                '`<img src="chorale.jpg" alt="La chorale" figcaption="La chorale en concert">`',
            },
            { label: '`<figcaption><img src="chorale.jpg" alt="La chorale"></figcaption>`' },
          ],
        },
        {
          question:
            'Complète l’encadré : `<___><h2>Le saviez-vous ?</h2><p>L’école compte 600 élèves.</p></___>` (la même balise deux fois)',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`aside`', correct: true },
            { label: '`figure`' },
            { label: '`main`' },
            { label: '`nav`' },
          ],
        },
        {
          question:
            'Où est le problème ? `<figure><figcaption>Le terrain</figcaption><img src="terrain.jpg" alt="Le terrain de football"><figcaption>Rénové en 2024</figcaption></figure>`',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Il y a deux légendes', correct: true },
            { label: 'L’image n’a pas de texte `alt`' },
            { label: '`<figure>` ne peut pas contenir d’image' },
          ],
        },
        {
          question: 'Quelle différence entre le texte `alt` et `<figcaption>` ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            {
              label:
                '`alt` remplace l’image pour qui ne la voit pas ; la légende s’affiche pour tous',
              correct: true,
            },
            { label: 'Aucune, ils font la même chose' },
            { label: 'La légende est invisible' },
          ],
        },
        {
          question: 'Que se passe-t-il pour le contenu principal si on retire un `<aside>` ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Il garde son sens', correct: true },
            { label: 'Il ne s’affiche plus' },
            { label: 'Il perd son titre' },
          ],
        },
      ],
    },

    // 6
    {
      slug: 'la-page-sur-telephone',
      kind: 'lecon',
      title: 'La page sur téléphone',
      steps: [
        {
          type: 'explication',
          content:
            'Sans indication, un navigateur de téléphone affiche souvent la page comme sur un grand écran, puis la **rétrécit** : le texte devient minuscule.',
        },
        {
          type: 'exemple',
          content: 'Cette ligne, dans le `<head>`, règle le problème :',
          code: '<meta name="viewport" content="width=device-width, initial-scale=1">',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`width=device-width` veut dire : « la page prend la largeur de l’écran de l’appareil ». `initial-scale=1` veut dire : « au départ, n’agrandis pas et ne rétrécis pas ». Mets cette ligne dans **toutes** tes pages.',
        },
        {
          type: 'exemple',
          content: 'Une autre balise `<meta>` décrit la page :',
          code: '<meta name="description" content="École primaire à Bandalungwa : inscriptions, classes et activités.">',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'La description ne s’affiche pas dans la page. Les moteurs de recherche peuvent la montrer sous le titre, dans leurs résultats. Écris une ou deux phrases claires sur le contenu de la page.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour que la page prenne la largeur de l’écran : `<meta name="viewport" content="width=___, initial-scale=1">`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`device-width`', correct: true },
            { label: '`100`' },
            { label: '`phone`' },
            { label: '`auto`' },
          ],
        },
        {
          question: 'Quel code décrit la page pour les moteurs de recherche ?',
          explanation: 'Relis l’exemple de la quatrième étape.',
          options: [
            {
              label:
                '`<meta name="description" content="Paroisse Saint-Joseph : horaires des messes.">`',
              correct: true,
            },
            { label: '`<meta description="Paroisse Saint-Joseph : horaires des messes.">`' },
            { label: '`<description>Paroisse Saint-Joseph : horaires des messes.</description>`' },
          ],
        },
        {
          question: 'Kevin a mis la ligne `viewport` dans le `<body>`. Où doit-elle être ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: 'Dans le `<head>`', correct: true },
            { label: 'Dans le `<footer>`' },
            { label: 'Après `</html>`' },
          ],
        },
        {
          question: 'Sans la ligne `viewport`, que voit-on souvent sur téléphone ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'La page rétrécie, avec un texte minuscule', correct: true },
            { label: 'Une page blanche' },
            { label: 'La page traduite en anglais' },
          ],
        },
        {
          question: 'La description s’affiche-t-elle dans la page ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Non', correct: true },
            { label: 'Oui, en haut de la page' },
            { label: 'Oui, dans le pied de page' },
          ],
        },
      ],
    },

    // 7
    {
      slug: 'la-langue-de-la-page',
      kind: 'lecon',
      title: 'La langue de la page',
      steps: [
        {
          type: 'explication',
          content:
            'L’attribut `lang` indique la **langue** du contenu. On le met sur la balise `<html>`, pour toute la page.',
        },
        {
          type: 'exemple',
          content: 'Une page en français :',
          code: '<html lang="fr">',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Pourquoi est-ce important ? Un lecteur d’écran choisit la bonne **prononciation** : sans `lang`, il pourrait lire un texte français avec une prononciation anglaise. Le navigateur peut aussi proposer une **traduction** adaptée.',
        },
        {
          type: 'explication',
          content:
            'On utilise un code court : `fr` pour le français, `en` pour l’anglais, `ln` pour le lingala, `sw` pour le swahili.',
        },
        {
          type: 'exemple',
          content: 'Un passage dans une autre langue peut avoir son propre `lang` :',
          code: '<p>Le cri de l’équipe : <span lang="ln">Tokende !</span></p>',
          codeLanguage: 'html',
        },
      ],
      quiz: [
        {
          question: 'Complète pour une page en français : `<html ___="fr">`',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`lang`', correct: true },
            { label: '`language`' },
            { label: '`langue`' },
            { label: '`charset`' },
          ],
        },
        {
          question: 'Quel code annonce un mot en lingala dans une page en français ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`<span lang="ln">Mbote</span>`', correct: true },
            { label: '`<span charset="ln">Mbote</span>`' },
            { label: '`<lingala>Mbote</lingala>`' },
          ],
        },
        {
          question: 'Où est le problème ? `<html><head lang="fr">…</head><body>…</body></html>`',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`lang` doit être sur `<html>`, pour toute la page', correct: true },
            { label: '`lang` doit être sur `<title>`' },
            { label: 'Il faut écrire `lang="français"`' },
          ],
        },
        {
          question: 'Pourquoi indiquer la langue de la page ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Pour la prononciation des lecteurs d’écran et la traduction', correct: true },
            { label: 'Pour changer la police d’écriture' },
            { label: 'Pour que la page se traduise toute seule' },
          ],
        },
        {
          question: 'Quel code de langue pour le swahili ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`sw`', correct: true },
            { label: '`ln`' },
            { label: '`fr`' },
            { label: '`en`' },
          ],
        },
      ],
    },

    // 8
    {
      slug: 'accessibilite-les-bases',
      kind: 'lecon',
      title: 'Accessibilité : les bases',
      steps: [
        {
          type: 'explication',
          content:
            'Une page **accessible** peut être utilisée par tout le monde : une personne aveugle qui écoute un lecteur d’écran, quelqu’un qui navigue au clavier, une personne qui voit mal, ou qui a une connexion très lente.',
        },
        {
          type: 'explication',
          content:
            'Première règle : chaque image utile a un texte `alt` qui dit ce qu’elle montre. Une image décorative a un `alt` vide, `alt=""`, pour que le lecteur d’écran l’ignore. N’écris pas « image de… » : le lecteur d’écran annonce déjà que c’est une image.',
        },
        {
          type: 'explication',
          content:
            'Deuxième règle : chaque champ de formulaire a un `<label>` relié par `for` et `id`. Sans label, le lecteur d’écran annonce seulement « zone de texte », sans dire ce qu’il faut écrire.',
        },
        {
          type: 'explication',
          content:
            'Troisième règle : les titres suivent un ordre logique, `<h1>`, puis `<h2>`, puis `<h3>`, sans sauter de niveau. Beaucoup d’utilisateurs de lecteurs d’écran passent de titre en titre pour parcourir la page, comme on feuillette un journal.',
        },
        {
          type: 'exemple',
          content: 'Les trois règles réunies :',
          code: `<h1>Paroisse Saint-Joseph</h1>
<h2>Horaires des messes</h2>
<img src="eglise.jpg" alt="L’église Saint-Joseph, vue de la rue">
<img src="motif.png" alt="">
<label for="nom">Ton nom</label>
<input type="text" id="nom" name="nom">`,
          codeLanguage: 'html',
        },
      ],
      quiz: [
        {
          question: 'Quelle image est la plus accessible ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            {
              label: '`<img src="bus.jpg" alt="Le bus de l’école devant le portail">`',
              correct: true,
            },
            { label: '`<img src="bus.jpg" alt="image du bus">`' },
            { label: '`<img src="bus.jpg">`' },
          ],
        },
        {
          question:
            'Complète pour une bordure décorative, que le lecteur d’écran doit ignorer : `<img src="bordure.png" ___>`',
          explanation: 'Relis la deuxième étape, sur les images décoratives.',
          options: [
            { label: '`alt=""`', correct: true },
            { label: '`alt="décoration"`' },
            { label: '`alt="image"`' },
            { label: 'Rien du tout' },
          ],
        },
        {
          question:
            'Pourquoi ce champ est-il difficile à comprendre avec un lecteur d’écran ? `<p>Ton nom</p><input type="text" id="nom" name="nom">`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Le texte n’est pas un `<label>` relié au champ', correct: true },
            { label: 'Il manque `required`' },
            { label: 'Il manque `placeholder`' },
          ],
        },
        {
          question:
            'Quel problème d’accessibilité y a-t-il dans `<h1>Paroisse</h1><h4>Horaires</h4>` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Un niveau de titre est sauté', correct: true },
            { label: 'Il y a trop de titres' },
            { label: '`<h4>` est trop petit' },
          ],
        },
        {
          question: 'Pour qui une page accessible est-elle utile ?',
          explanation: 'Relis la première étape.',
          options: [
            {
              label: 'Pour tout le monde, y compris les personnes en situation de handicap',
              correct: true,
            },
            { label: 'Seulement pour les personnes aveugles' },
            { label: 'Seulement pour les moteurs de recherche' },
          ],
        },
      ],
    },

    // 9
    {
      slug: 'accessibilite-liens-et-boutons',
      kind: 'lecon',
      title: 'Accessibilité : liens et boutons',
      steps: [
        {
          type: 'explication',
          content:
            'Un lecteur d’écran peut afficher la **liste de tous les liens** de la page, sans le texte autour. Un lien « cliquez ici » ne veut alors plus rien dire. Écris un texte de lien qui a du sens tout seul.',
        },
        {
          type: 'exemple',
          content: 'Le même lien, mal puis bien écrit :',
          code: `<!-- À éviter -->
<p>Pour les horaires, <a href="horaires.html">cliquez ici</a>.</p>
<!-- Mieux -->
<p>Voir les <a href="horaires.html">horaires des messes</a>.</p>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '**Lien ou bouton ?** Un lien (`<a href>`) **emmène ailleurs** : une autre page, une autre partie de la page. Un bouton (`<button>`) **fait une action** sur place : envoyer un formulaire, ouvrir un menu.',
        },
        {
          type: 'explication',
          content:
            'N’utilise pas un `<div>` ou un `<span>` comme bouton : on ne peut pas l’atteindre avec la touche Tab du clavier, et un lecteur d’écran ne l’annonce pas comme un bouton. `<a href>` et `<button>` font tout cela tout seuls.',
        },
        {
          type: 'explication',
          content:
            'Si un lien s’ouvre dans un nouvel onglet (`target="_blank"`), préviens le visiteur dans le texte du lien : « Voir la vidéo (nouvel onglet) ».',
        },
      ],
      quiz: [
        {
          question: 'Quel lien est le plus accessible ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`<a href="horaires.html">Horaires des messes</a>`', correct: true },
            { label: '`<a href="horaires.html">Cliquez ici</a>`' },
            { label: '`<a href="horaires.html">Lien</a>`' },
          ],
        },
        {
          question: 'Quel code utiliser pour envoyer le formulaire d’inscription ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`<button type="submit">S’inscrire</button>`', correct: true },
            { label: '`<a href="#">S’inscrire</a>`' },
            { label: '`<div>S’inscrire</div>`' },
          ],
        },
        {
          question:
            'Quel est le problème de `<div class="bouton">Envoyer</div>`, utilisé comme bouton ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            {
              label: 'On ne l’atteint pas au clavier, et il n’est pas annoncé comme un bouton',
              correct: true,
            },
            { label: 'Il est trop petit' },
            { label: 'Il lui manque un `href`' },
          ],
        },
        {
          question:
            'Complète pour prévenir le visiteur : `<a href="https://www.youtube.com" target="_blank">Voir la vidéo ___</a>`',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`(nouvel onglet)`', correct: true },
            { label: '`(cliquez ici)`' },
            { label: '`(lien)`' },
          ],
        },
        {
          question: 'Pour aller à la page « Contact », lien ou bouton ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Un lien', correct: true },
            { label: 'Un bouton' },
            { label: 'Un `<div>`' },
          ],
        },
      ],
    },

    // 10
    {
      slug: 'tableaux-accessibles',
      kind: 'lecon',
      title: 'Des tableaux accessibles',
      steps: [
        {
          type: 'explication',
          content:
            'Un tableau doit pouvoir se comprendre **sans le voir**. Deux outils aident : un **titre** de tableau et des **en-têtes** bien reliés aux cases.',
        },
        {
          type: 'exemple',
          content: '`<caption>` donne un titre au tableau :',
          code: `<table>
  <caption>Horaires des messes</caption>
  <tr><th scope="col">Jour</th><th scope="col">Heure</th></tr>
  <tr><td>Dimanche</td><td>7 h</td></tr>
</table>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`<caption>` se place **juste après** `<table>`, en premier. Il s’affiche au-dessus du tableau, et un lecteur d’écran l’annonce avant de lire les cases.',
        },
        {
          type: 'explication',
          content:
            '`scope` dit ce que décrit une case `<th>` : `scope="col"` pour une **colonne**, `scope="row"` pour une **ligne**. Le lecteur d’écran peut alors annoncer, pour chaque case, l’en-tête qui va avec.',
        },
        {
          type: 'exemple',
          content: 'Ici, « Dimanche » est l’en-tête de sa ligne :',
          code: `<tr>
  <th scope="row">Dimanche</th>
  <td>7 h</td>
  <td>10 h</td>
</tr>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Un tableau sert aux **données** : prix, horaires, résultats. N’utilise pas un tableau pour placer des éléments sur la page : c’est le travail de CSS.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour donner un titre au tableau : `<table><___>Résultats du concours</___><tr>…</tr></table>` (la même balise deux fois)',
          explanation: 'Relis la deuxième et la troisième étape.',
          options: [
            { label: '`caption`', correct: true },
            { label: '`title`' },
            { label: '`th`' },
            { label: '`legend`' },
          ],
        },
        {
          question: 'Quel en-tête décrit une colonne ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`<th scope="col">Heure</th>`', correct: true },
            { label: '`<th scope="row">Heure</th>`' },
            { label: '`<td scope="col">Heure</td>`' },
          ],
        },
        {
          question:
            'Où est le problème ? `<table><tr><td>Lundi</td></tr><caption>Horaires</caption></table>`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`<caption>` doit venir en premier dans le tableau', correct: true },
            { label: '`<caption>` doit être en dehors du tableau' },
            { label: 'Il faut `scope` sur `<caption>`' },
          ],
        },
        {
          question:
            'Jonathan utilise un tableau pour placer son logo à gauche et son menu à droite. Est-ce une bonne idée ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Non, ce n’est pas le rôle d’un tableau', correct: true },
            { label: 'Oui, c’est son rôle' },
            { label: 'Oui, si le tableau a un titre' },
          ],
        },
        {
          question: 'À quoi sert l’attribut `scope` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'À dire si un en-tête décrit une colonne ou une ligne', correct: true },
            { label: 'À fusionner des cases' },
            { label: 'À donner un titre au tableau' },
          ],
        },
      ],
    },

    // 11
    {
      slug: 'organiser-un-formulaire',
      kind: 'lecon',
      title: 'Organiser un formulaire',
      steps: [
        {
          type: 'explication',
          content:
            'Dans un long formulaire, on regroupe les champs qui vont ensemble avec `<fieldset>`. Le navigateur les entoure d’un cadre.',
        },
        {
          type: 'explication',
          content:
            '`<legend>` donne un **titre** au groupe. Il se place en **premier** dans le `<fieldset>`.',
        },
        {
          type: 'exemple',
          content: 'Le choix de la classe, à l’inscription :',
          code: `<fieldset>
  <legend>Classe souhaitée</legend>
  <input type="radio" id="p1" name="classe" value="1">
  <label for="p1">1re primaire</label>
  <input type="radio" id="p2" name="classe" value="2">
  <label for="p2">2e primaire</label>
</fieldset>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'C’est très utile pour les **boutons radio** et les **cases à cocher** : chaque label dit seulement « 1re primaire », mais la légende dit **à quelle question** on répond. Le lecteur d’écran annonce la légende avec les choix.',
        },
        {
          type: 'explication',
          content:
            'Un formulaire peut contenir plusieurs `<fieldset>` : « Informations sur l’élève », « Informations sur les parents ».',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour donner un titre au groupe : `<fieldset><___>Moyen de paiement</___>…</fieldset>` (la même balise deux fois)',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`legend`', correct: true },
            { label: '`label`' },
            { label: '`caption`' },
            { label: '`title`' },
          ],
        },
        {
          question: 'Quel code regroupe les choix de repas, avec un titre ?',
          explanation: 'Relis l’exemple de la troisième étape.',
          options: [
            {
              label:
                '`<fieldset><legend>Repas</legend><input type="radio" id="fufu" name="repas"><label for="fufu">Fufu</label></fieldset>`',
              correct: true,
            },
            { label: '`<legend><fieldset>Repas</fieldset></legend>`' },
            { label: '`<form legend="Repas"></form>`' },
          ],
        },
        {
          question:
            'Où est le problème ? `<fieldset><input type="radio" id="oui" name="cantine"><label for="oui">Oui</label><legend>Cantine</legend></fieldset>`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`<legend>` doit venir en premier dans le `<fieldset>`', correct: true },
            { label: 'Il manque un `<form>` dans le `<fieldset>`' },
            { label: '`<legend>` doit être remplacé par un `<label>`' },
          ],
        },
        {
          question: 'Pourquoi `<legend>` est-il utile pour des boutons radio ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Il dit à quelle question répondent les choix', correct: true },
            { label: 'Il coche le premier choix' },
            { label: 'Il envoie le formulaire' },
          ],
        },
        {
          question: 'Un formulaire peut-il contenir plusieurs `<fieldset>` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Oui', correct: true },
            { label: 'Non' },
            { label: 'Deux au maximum' },
          ],
        },
      ],
    },

    // 12
    {
      slug: 'controler-les-saisies',
      kind: 'lecon',
      title: 'Contrôler les saisies',
      steps: [
        {
          type: 'explication',
          content:
            'Au niveau intermédiaire, tu as vu `required`, `min` et `max`. D’autres attributs contrôlent la **longueur** et la **forme** de ce que le visiteur écrit.',
        },
        {
          type: 'exemple',
          content: '`minlength` et `maxlength` fixent le nombre minimum et maximum de caractères :',
          code: '<input type="text" name="nom" minlength="2" maxlength="40">',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Avec `maxlength`, le navigateur empêche d’écrire plus de caractères. Avec `minlength`, il refuse d’envoyer un texte trop court et affiche un message.',
        },
        {
          type: 'exemple',
          content:
            '`pattern` impose une **forme** précise, décrite par une **expression régulière** (un petit langage pour décrire du texte) :',
          code: '<input type="tel" name="telephone" pattern="\\+243[0-9]{9}" title="+243 suivi de 9 chiffres, sans espace">',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Ici, `\\+243` veut dire « commence par +243 », et `[0-9]{9}` « puis exactement 9 chiffres ». L’attribut `title` explique la forme attendue : le navigateur peut l’afficher dans son message d’erreur.',
        },
        {
          type: 'explication',
          content:
            'Comme toujours, ces contrôles aident le visiteur mais ne protègent rien : ils peuvent être contournés, et le serveur doit vérifier à nouveau.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour un mot de passe d’au moins 8 caractères : `<input type="password" name="mdp" ___="8">`',
          explanation: 'Relis la deuxième et la troisième étape.',
          options: [
            { label: '`minlength`', correct: true },
            { label: '`maxlength`' },
            { label: '`min`' },
            { label: '`size`' },
          ],
        },
        {
          question: 'Quel champ limite le prénom à 30 caractères ?',
          explanation:
            'Relis la deuxième étape. Attention : un des attributs proposés sert aux nombres.',
          options: [
            { label: '`<input type="text" name="prenom" maxlength="30">`', correct: true },
            { label: '`<input type="text" name="prenom" max="30">`' },
            { label: '`<input type="text" name="prenom" pattern="30">`' },
          ],
        },
        {
          question: 'Avec `pattern="\\+243[0-9]{9}"`, quel numéro est accepté ?',
          explanation: 'Relis la cinquième étape : elle explique chaque partie du motif.',
          options: [
            { label: '`+243810000000`', correct: true },
            { label: '`0810000000`' },
            { label: '`+243 81 000 00 00`' },
          ],
        },
        {
          question: 'À quoi sert l’attribut `title` à côté de `pattern` ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: 'À expliquer la forme attendue au visiteur', correct: true },
            { label: 'À donner un titre à la page' },
            { label: 'À rendre le champ obligatoire' },
          ],
        },
        {
          question: 'Ces contrôles du navigateur suffisent-ils à protéger le site ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Non, le serveur doit vérifier à nouveau', correct: true },
            { label: 'Oui, toujours' },
            { label: 'Oui, avec `pattern`' },
          ],
        },
      ],
    },

    // 13
    {
      slug: 'contenu-repliable',
      kind: 'lecon',
      title: 'Le contenu repliable',
      steps: [
        {
          type: 'explication',
          content:
            '`<details>` crée un bloc **repliable** : le visiteur voit un titre et le touche pour afficher le reste. Pratique pour une FAQ (foire aux questions) sur un petit écran.',
        },
        {
          type: 'exemple',
          content: 'Une question de la FAQ de l’école :',
          code: `<details>
  <summary>Quand ont lieu les inscriptions ?</summary>
  <p>Du 1er au 31 août, au secrétariat de l’école.</p>
</details>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`<summary>` donne le texte **toujours visible**, avec une petite flèche. Il se place en **premier** dans `<details>`. Le reste est caché jusqu’à ce qu’on touche le titre.',
        },
        {
          type: 'explication',
          content:
            'Aucun JavaScript n’est nécessaire : le navigateur ouvre et ferme le bloc tout seul, au toucher comme au clavier.',
        },
        {
          type: 'explication',
          content:
            'L’attribut `open` affiche le bloc **déjà ouvert** au chargement de la page : `<details open>`.',
        },
      ],
      quiz: [
        {
          question:
            'Complète la question de la FAQ : `<details><___>Faut-il un uniforme ?</___><p>Oui : chemise blanche et pantalon bleu.</p></details>` (la même balise deux fois)',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`summary`', correct: true },
            { label: '`legend`' },
            { label: '`caption`' },
            { label: '`title`' },
          ],
        },
        {
          question: 'Quel code affiche une réponse déjà ouverte ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`<details open><summary>Prix</summary><p>…</p></details>`', correct: true },
            { label: '`<details visible><summary>Prix</summary><p>…</p></details>`' },
            { label: '`<details><summary open>Prix</summary><p>…</p></details>`' },
          ],
        },
        {
          question:
            'Où est le problème ? `<details><p>Du 1er au 31 août.</p><summary>Inscriptions</summary></details>`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`<summary>` doit venir en premier', correct: true },
            { label: 'Il manque `open`' },
            { label: '`<p>` est interdit dans `<details>`' },
          ],
        },
        {
          question: 'Faut-il du JavaScript pour ouvrir un `<details>` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Non', correct: true },
            { label: 'Oui' },
            { label: 'Seulement sur téléphone' },
          ],
        },
        {
          question: 'Que voit le visiteur avant de toucher le bloc ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Seulement le texte de `<summary>`', correct: true },
            { label: 'Tout le contenu' },
            { label: 'Rien du tout' },
          ],
        },
      ],
    },

    // 14
    {
      slug: 'relier-css-et-javascript',
      kind: 'lecon',
      title: 'Relier CSS et JavaScript',
      steps: [
        {
          type: 'explication',
          content:
            'Une page HTML peut utiliser des fichiers **CSS** (l’apparence) et **JavaScript** (l’interactivité). On les écrit dans des fichiers séparés, puis on les **relie** à la page. Tu apprendras ces langages dans les cours suivants.',
        },
        {
          type: 'exemple',
          content: 'Dans le `<head>`, `<link>` relie une feuille de style CSS :',
          code: '<link rel="stylesheet" href="style.css">',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`rel="stylesheet"` dit que le fichier est une **feuille de style**, et `href` donne son adresse. `<link>` est une balise orpheline. À ne pas confondre avec `<a>` : il ne crée pas de lien cliquable.',
        },
        {
          type: 'exemple',
          content: '`<script>` relie un fichier JavaScript :',
          code: '<script src="script.js" defer></script>',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`<script>` a **toujours** une balise fermante, même quand il est vide. Avec `defer`, le navigateur lance le script seulement après avoir lu toute la page : on peut alors le placer dans le `<head>`.',
        },
        {
          type: 'exemple',
          content: 'Un `<head>` complet :',
          code: `<head>
  <meta charset="utf-8">
  <title>Les Étoiles</title>
  <link rel="stylesheet" href="style.css">
  <script src="script.js" defer></script>
</head>`,
          codeLanguage: 'html',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour relier la feuille de style : `<link rel="___" href="style.css">`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`stylesheet`', correct: true },
            { label: '`style`' },
            { label: '`css`' },
            { label: '`link`' },
          ],
        },
        {
          question: 'Quel code relie le fichier `menu.js` ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: '`<script src="menu.js" defer></script>`', correct: true },
            { label: '`<script src="menu.js" defer>`' },
            { label: '`<link rel="script" href="menu.js">`' },
          ],
        },
        {
          question:
            'Pourquoi ce lien n’apparaît-il pas dans la page ? `<link href="contact.html">Contact</link>`',
          explanation: 'Relis la troisième étape.',
          options: [
            {
              label: '`<link>` relie un fichier à la page, il ne crée pas de lien cliquable',
              correct: true,
            },
            { label: 'Il manque `target="_blank"`' },
            { label: 'Il faut l’écrire en majuscules' },
          ],
        },
        {
          question: 'Où place-t-on `<link rel="stylesheet">` ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: 'Dans le `<head>`', correct: true },
            { label: 'Dans le `<footer>`' },
            { label: 'Après `</html>`' },
          ],
        },
        {
          question: 'Que fait l’attribut `defer` ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: 'Le script attend que toute la page soit lue', correct: true },
            { label: 'Le script ne s’exécute jamais' },
            { label: 'Le script s’exécute deux fois' },
          ],
        },
      ],
    },

    // 15
    {
      slug: 'erreurs-frequentes',
      kind: 'lecon',
      title: 'Éviter les erreurs fréquentes',
      steps: [
        {
          type: 'explication',
          content:
            'Le navigateur est très **tolérant** : il essaie d’afficher la page même quand le code contient des erreurs. Mais il **devine**, et pas toujours comme tu le voudrais. Mieux vaut écrire un code sans erreur.',
        },
        {
          type: 'explication',
          content:
            'Erreur 1 : une balise **pas fermée** ou **mal imbriquée**, comme `<p>Bienvenue <strong>à tous</p>`. Le texte qui suit risque d’être en gras, lui aussi.',
        },
        {
          type: 'explication',
          content:
            'Erreur 2 : un **guillemet oublié** dans un attribut, comme `<a href="contact.html>Contact</a>`. Le navigateur lit la suite comme faisant partie de l’adresse : le lien disparaît ou mène au mauvais endroit.',
        },
        {
          type: 'explication',
          content:
            'Erreur 3 : un `id` **en double**, un `<label>` mal relié, une image **sans `alt`**, un titre qui saute un niveau. La page s’affiche, mais elle est moins accessible.',
        },
        {
          type: 'explication',
          content:
            'Pour trouver tes erreurs, utilise un **validateur** : le service gratuit du W3C, `validator.w3.org`, lit ton code et liste les erreurs avec leur numéro de ligne.',
        },
        {
          type: 'explication',
          content:
            'Prends aussi l’habitude de relire ton code bien indenté : une balise mal fermée s’y voit beaucoup plus vite.',
        },
      ],
      quiz: [
        {
          question: 'Qu’est-ce qui ne va pas dans `<p>Bienvenue <strong>à tous</p>` ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`<strong>` n’est pas fermé', correct: true },
            { label: 'Le paragraphe est vide' },
            { label: '`<strong>` est interdit dans un paragraphe' },
          ],
        },
        {
          question:
            'Pourquoi ce lien ne marche-t-il pas ? `<a href="contact.html>Nous contacter</a>`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Il manque un guillemet après `contact.html`', correct: true },
            { label: 'Il manque `target="_blank"`' },
            { label: '`href` doit s’écrire `src`' },
          ],
        },
        {
          question: 'Quel code est correct ?',
          explanation: 'Souviens-toi de la règle d’or des boîtes, vue au niveau débutant.',
          options: [
            { label: '`<ul><li>Fufu</li><li>Pondu</li></ul>`', correct: true },
            { label: '`<ul><li>Fufu</li></li>Pondu</li></ul>`' },
            { label: '`<ul><li>Fufu<ul></li>Pondu</li>`' },
          ],
        },
        {
          question:
            'Le navigateur affiche ta page malgré une erreur. Ton code est-il correct pour autant ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Non, le navigateur devine, et pas toujours bien', correct: true },
            { label: 'Oui, s’il s’affiche, il est correct' },
            { label: 'Oui, le navigateur corrige le fichier' },
          ],
        },
        {
          question: 'Quel outil liste les erreurs de ton code HTML ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: 'Le validateur du W3C', correct: true },
            { label: 'Le titre de l’onglet' },
            { label: 'Le lecteur d’écran' },
          ],
        },
      ],
    },

    // 16
    {
      slug: 'recapitulatif',
      kind: 'lecon',
      title: 'Récapitulatif : une page sémantique complète',
      steps: [
        {
          type: 'explication',
          content:
            'Récapitulons tout le cours avec la page d’accueil d’une école : une page sémantique, accessible et prête pour le téléphone.',
        },
        {
          type: 'exemple',
          content:
            'La langue, l’encodage, la ligne pour le téléphone, le titre et la feuille de style :',
          code: `<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Les Étoiles</title>
  <link rel="stylesheet" href="style.css">
</head>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content: 'L’en-tête, avec le menu :',
          code: `<header>
  <h1>Complexe scolaire Les Étoiles</h1>
  <nav>
    <ul>
      <li><a href="index.html">Accueil</a></li>
      <li><a href="contact.html">Contact</a></li>
    </ul>
  </nav>
</header>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content: 'Le contenu principal, avec une section :',
          code: `<main>
  <section>
    <h2>Nos classes</h2>
    <p>De la 1re à la 6e primaire.</p>
  </section>
</main>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content: 'Dans le `<main>`, une illustration et une question repliable :',
          code: `<figure>
  <img src="cour.jpg" alt="Des élèves jouent dans la cour">
  <figcaption>La cour, à la récréation.</figcaption>
</figure>
<details>
  <summary>Quand ont lieu les inscriptions ?</summary>
  <p>Du 1er au 31 août.</p>
</details>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content:
            'Enfin, le pied de page. Après ce QCM, l’exercice te demandera de rendre sémantique la page d’une école.',
          code: `<footer>
  <p>Avenue Kasa-Vubu, Bandalungwa. Tél. : +243 81 000 00 00</p>
</footer>`,
          codeLanguage: 'html',
        },
      ],
      quiz: [
        {
          question: 'Complète pour une page en français : `<html ___>`',
          explanation: 'Revois la leçon « La langue de la page ».',
          options: [
            { label: '`lang="fr"`', correct: true },
            { label: '`charset="fr"`' },
            { label: '`language="french"`' },
          ],
        },
        {
          question: 'Quel code adapte la page à l’écran du téléphone ?',
          explanation: 'Revois la leçon « La page sur téléphone ».',
          options: [
            {
              label: '`<meta name="viewport" content="width=device-width, initial-scale=1">`',
              correct: true,
            },
            { label: '`<meta name="description" content="width=device-width">`' },
            { label: '`<meta charset="device-width">`' },
          ],
        },
        {
          question:
            'Ce menu principal manque de sens. Pourquoi ? `<header><h1>Les Étoiles</h1><div><a href="index.html">Accueil</a><a href="contact.html">Contact</a></div></header>`',
          explanation: 'Revois la leçon « Les menus de navigation ».',
          options: [
            { label: 'Les liens devraient être dans un `<nav>`', correct: true },
            { label: 'Il manque `target="_blank"`' },
            { label: '`<h1>` doit être en dehors du `<header>`' },
          ],
        },
        {
          question: 'Quel contenu va dans un `<article>` ?',
          explanation: 'Revois la leçon « Sections et articles ».',
          options: [
            { label: 'Une actualité qu’on pourrait lire seule', correct: true },
            { label: 'Le menu du site' },
            { label: 'L’adresse de l’école' },
          ],
        },
        {
          question: 'Que contient le `alt` d’une image décorative ?',
          explanation: 'Revois la leçon « Accessibilité : les bases ».',
          options: [
            { label: 'Rien : `alt=""`', correct: true },
            { label: 'Le mot « décoration »' },
            { label: 'Le nom du fichier' },
          ],
        },
        {
          question: 'Quelle balise donne un titre à un groupe de champs ?',
          explanation: 'Revois la leçon « Organiser un formulaire ».',
          options: [
            { label: '`<legend>`', correct: true },
            { label: '`<caption>`' },
            { label: '`<summary>`' },
          ],
        },
      ],
    },
  ],

  exercise: {
    title: 'La page d’accueil de mon école',
    instructions: `La page de l’école « Les Étoiles » est écrite avec des \`<div>\`. Rends-la sémantique et prête pour le téléphone :
- indique que la page est en français (\`lang="fr"\`) et ajoute la ligne \`viewport\` pour les téléphones ;
- remplace les \`<div>\` par les bonnes balises : l’en-tête avec son menu, le contenu principal avec 2 sections, le pied de page ;
- mets la photo dans une illustration, avec une légende ;
- ajoute dans le contenu principal une question repliable « Quand ont lieu les inscriptions ? ».`,
    language: 'html',
    starterCode: `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>Complexe scolaire Les Étoiles</title>
    <!-- 1. La ligne pour les téléphones -->
  </head>
  <body>
    <!-- 2. L’en-tête, avec le menu -->
    <div>
      <h1>Complexe scolaire Les Étoiles</h1>
      <div>
        <a href="index.html">Accueil</a>
        <a href="classes.html">Nos classes</a>
        <a href="contact.html">Contact</a>
      </div>
    </div>

    <!-- 3. Le contenu principal, avec 2 sections -->
    <div>
      <div>
        <h2>Nos classes</h2>
        <p>De la 1re à la 6e primaire, à Bandalungwa.</p>
      </div>
      <div>
        <h2>Nos activités</h2>
        <p>Football, chorale et théâtre, le mercredi après-midi.</p>
      </div>

      <!-- 4. La photo, avec une légende -->
      <img src="cour.jpg" alt="Des élèves jouent dans la cour">

      <!-- 5. La question repliable -->
    </div>

    <!-- 6. Le pied de page -->
    <div>
      <p>Avenue Kasa-Vubu, Bandalungwa. Tél. : +243 81 000 00 00</p>
    </div>
  </body>
</html>
`,
    checks: [
      {
        label: 'La page indique qu’elle est en français',
        kind: 'html_attribute',
        selector: 'html',
        attribute: 'lang',
        value: 'fr',
        hint: 'Revois la leçon « La langue de la page » : sur quelle balise met-on l’attribut ?',
      },
      {
        label: 'La page est prête pour l’écran des téléphones',
        kind: 'html_element_exists',
        selector: 'meta[name="viewport"][content*="width=device-width"]',
        hint: 'Revois la leçon « La page sur téléphone ».',
      },
      {
        label: 'Le titre principal est dans l’en-tête',
        kind: 'html_element_exists',
        selector: 'header h1',
        hint: 'Revois la leçon « Le HTML sémantique ».',
      },
      {
        label: 'Le menu est dans l’en-tête',
        kind: 'html_element_exists',
        selector: 'header nav',
        hint: 'Revois la leçon « Les menus de navigation ».',
      },
      {
        label: 'Le menu contient au moins 3 liens',
        kind: 'html_element_count',
        selector: 'nav a',
        min: 3,
        hint: 'Les trois liens du départ doivent se trouver dans le menu.',
      },
      {
        label: 'Le contenu principal contient au moins 2 sections',
        kind: 'html_element_count',
        selector: 'main section',
        min: 2,
        hint: 'Revois les leçons « Le HTML sémantique » et « Sections et articles ».',
      },
      {
        label: 'La photo est dans une illustration',
        kind: 'html_element_exists',
        selector: 'figure img',
        hint: 'Revois la leçon « Compléments et illustrations ».',
      },
      {
        label: 'L’illustration a une légende',
        kind: 'html_element_exists',
        selector: 'figure figcaption',
        hint: 'Revois la leçon « Compléments et illustrations ».',
      },
      {
        label: 'Une question repliable parle des inscriptions',
        kind: 'html_element_text',
        selector: 'main details summary',
        text: 'inscriptions',
        hint: 'Revois la leçon « Le contenu repliable » : la question est le texte toujours visible.',
      },
      {
        label: 'L’adresse est dans le pied de page',
        kind: 'html_element_exists',
        selector: 'footer p',
        hint: 'Revois la leçon « Le HTML sémantique ».',
      },
    ],
    solution: `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <title>Complexe scolaire Les Étoiles</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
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

      <details>
        <summary>Quand ont lieu les inscriptions ?</summary>
        <p>Du 1er au 31 août, au secrétariat.</p>
      </details>
    </main>

    <footer>
      <p>Avenue Kasa-Vubu, Bandalungwa. Tél. : +243 81 000 00 00</p>
    </footer>
  </body>
</html>
`,
  },
})
