import { defineLevel } from '#services/content/define'

/**
 * Cours HTML, niveau intermédiaire : tableaux, formulaires et organisation.
 * Fil rouge des exemples : le FC Matonge, un club de football de quartier.
 */
export default defineLevel({
  title: 'Tableaux et formulaires',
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
            'Avant d’aller plus loin, révisons l’essentiel. Chaque page suit le même squelette, avec `<meta charset="utf-8">` et `<title>` dans le `<head>`, et le contenu visible dans le `<body>`.',
        },
        {
          type: 'exemple',
          content: 'Un titre principal et un paragraphe avec un passage important :',
          code: `<h1>FC Matonge</h1>
<p>Le club de foot du quartier, <strong>ouvert à tous</strong>.</p>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content: 'Une liste à puces et un lien vers une autre page du site :',
          code: `<ul>
  <li>Entraînement le mardi</li>
  <li>Match le samedi</li>
</ul>
<a href="contact.html">Nous contacter</a>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content: 'Une image avec son texte alternatif :',
          code: '<img src="equipe.jpg" alt="L’équipe du FC Matonge en maillot vert">',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Dans ce niveau, tu vas présenter des données dans des **tableaux**, créer des **formulaires** pour que tes visiteurs t’envoient des informations, et mieux **organiser** ta page.',
        },
      ],
      quiz: [
        {
          question:
            'Complète le `<head>` pour bien afficher les accents : `<head>___<title>FC Matonge</title></head>`',
          explanation:
            'Revois la leçon « Le titre de l’onglet et les accents » du niveau débutant.',
          options: [
            { label: '`<meta charset="utf-8">`', correct: true },
            { label: '`<br>`' },
            { label: '`<h1>`' },
            { label: '`<body>`' },
          ],
        },
        {
          question: 'Où est l’erreur dans `<p>Match <strong>samedi</p></strong>` ?',
          explanation:
            'Souviens-toi de la règle d’or du niveau débutant, avec les boîtes rangées les unes dans les autres.',
          options: [
            { label: 'Les balises sont fermées dans le mauvais ordre', correct: true },
            { label: '`<strong>` ne peut pas être dans un paragraphe' },
            { label: 'Il manque un `<br>`' },
          ],
        },
        {
          question: 'Quel code crée un lien vers la page `equipe.html` ?',
          explanation: 'Revois la leçon « Liens vers mes autres pages ».',
          options: [
            { label: '`<a href="equipe.html">L’équipe</a>`', correct: true },
            { label: '`<a src="equipe.html">L’équipe</a>`' },
            { label: '`<img href="equipe.html">`' },
          ],
        },
        {
          question: 'Pourquoi écrire un texte `alt` pour chaque image ?',
          explanation: 'Revois la leçon « Les images ».',
          options: [
            { label: 'Pour les connexions lentes et les lecteurs d’écran', correct: true },
            { label: 'Pour agrandir l’image' },
            { label: 'Pour rendre l’image cliquable' },
          ],
        },
        {
          question: 'Quel code pour l’ordre d’arrivée d’une course ?',
          explanation: 'Revois la question à se poser dans la leçon « Les listes numérotées ».',
          options: [
            { label: '`<ol><li>Kevin</li><li>Awa</li></ol>`', correct: true },
            { label: '`<ul><li>Kevin</li><li>Awa</li></ul>`' },
            { label: '`<p>Kevin</p><p>Awa</p>`' },
          ],
        },
      ],
    },

    // 2
    {
      slug: 'les-tableaux',
      kind: 'lecon',
      title: 'Les tableaux',
      steps: [
        {
          type: 'explication',
          content:
            'Un **tableau** range des données en **lignes** et en **colonnes**, comme les prix affichés au marché. Il s’écrit avec `<table>`.',
        },
        {
          type: 'explication',
          content:
            'Un tableau se construit **ligne par ligne**. Chaque ligne s’écrit avec `<tr>`, de *table row* (ligne de tableau), et chaque case avec `<td>`, de *table data* (donnée du tableau).',
        },
        {
          type: 'exemple',
          content: 'Les prix de Maman Grâce au marché :',
          code: `<table>
  <tr><td>Tomates</td><td>2 000 FC</td></tr>
  <tr><td>Oignons</td><td>1 500 FC</td></tr>
  <tr><td>Piment</td><td>500 FC</td></tr>
</table>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Ici, il y a 3 lignes (`<tr>`) de 2 cases (`<td>`) : le navigateur forme 2 colonnes tout seul. Les `<td>` se placent toujours **dans** un `<tr>`, et les `<tr>` dans le `<table>`.',
        },
        {
          type: 'explication',
          content:
            'Chaque ligne doit avoir le **même nombre de cases** ; sinon, le tableau est **irrégulier** : une ligne plus courte laisse un vide à droite. Sans CSS, le tableau n’a pas de bordures : tu les ajouteras dans le cours CSS.',
        },
      ],
      quiz: [
        {
          question: 'Quel code crée une ligne de 2 cases ?',
          explanation: 'La quatrième étape dit dans quoi se placent les cases et les lignes.',
          options: [
            { label: '`<tr><td>Riz</td><td>3 000 FC</td></tr>`', correct: true },
            { label: '`<td><tr>Riz</tr><tr>3 000 FC</tr></td>`' },
            { label: '`<tr>Riz 3 000 FC</tr>`' },
          ],
        },
        {
          question: 'Complète la case manquante : `<tr><td>Manioc</td>___1 000 FC</td></tr>`',
          explanation: 'Relis la deuxième étape : elle dit avec quelle balise s’écrit chaque case.',
          options: [
            { label: '`<td>`', correct: true },
            { label: '`<tr>`' },
            { label: '`<table>`' },
            { label: '`</td>`' },
          ],
        },
        {
          question:
            'Combien de colonnes affiche `<table><tr><td>A</td><td>B</td><td>C</td></tr><tr><td>D</td><td>E</td><td>F</td></tr></table>` ?',
          explanation: 'La quatrième étape explique comment le navigateur forme les colonnes.',
          options: [{ label: '3', correct: true }, { label: '2' }, { label: '6' }],
        },
        {
          question: 'Avec quelle balise écrit-on chaque ligne d’un tableau ?',
          explanation: 'La deuxième étape dit comment on construit un tableau.',
          options: [
            { label: '`<tr>`', correct: true },
            { label: '`<td>`' },
            { label: '`<li>`' },
            { label: '`<table>`' },
          ],
        },
        {
          question:
            'Pourquoi ce tableau est-il irrégulier, avec un vide à droite de « Oignons » ? `<tr><td>Tomates</td><td>2 000 FC</td></tr><tr><td>Oignons</td></tr>`',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'La seconde ligne a une case de moins', correct: true },
            { label: 'Il manque un `<br>`' },
            { label: 'Les prix doivent être dans un `<p>`' },
          ],
        },
      ],
    },

    // 3
    {
      slug: 'en-tetes-de-tableau',
      kind: 'lecon',
      title: 'Les en-têtes de tableau',
      steps: [
        {
          type: 'explication',
          content:
            'La première ligne d’un tableau donne souvent le **nom de chaque colonne** : « Produit », « Prix ». Ces cases d’en-tête s’écrivent avec `<th>`, de *table header*, au lieu de `<td>`. En général, le navigateur les met en gras et les centre.',
        },
        {
          type: 'exemple',
          content: 'La ligne d’en-tête, puis les données :',
          code: `<table>
  <tr><th>Produit</th><th>Prix</th></tr>
  <tr><td>Tomates</td><td>2 000 FC</td></tr>
  <tr><td>Oignons</td><td>1 500 FC</td></tr>
</table>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Pour mieux organiser, on range la ligne d’en-tête dans `<thead>` (la tête du tableau) et les lignes de données dans `<tbody>` (le corps du tableau). Comme `<head>` et `<body>` pour la page !',
        },
        {
          type: 'exemple',
          content: 'Le même tableau, organisé :',
          code: `<table>
  <thead>
    <tr><th>Produit</th><th>Prix</th></tr>
  </thead>
  <tbody>
    <tr><td>Tomates</td><td>2 000 FC</td></tr>
  </tbody>
</table>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`<th>` ne sert pas qu’à mettre en gras : il dit que la case est un **titre de colonne**. Un lecteur d’écran peut ainsi annoncer « Prix : 2 000 FC ».',
        },
      ],
      quiz: [
        {
          question: 'Quel code crée une ligne d’en-tête « Joueur », « Buts » ?',
          explanation:
            'La première étape dit quelle balise remplace la case ordinaire pour les noms de colonnes.',
          options: [
            { label: '`<tr><th>Joueur</th><th>Buts</th></tr>`', correct: true },
            { label: '`<tr><td>Joueur</td><td>Buts</td></tr>`' },
            { label: '`<th><tr>Joueur</tr><tr>Buts</tr></th>`' },
          ],
        },
        {
          question: 'Complète : `<table>___<tr><th>Jour</th><th>Heure</th></tr></thead>`',
          explanation: 'Relis la troisième étape : elle dit où l’on range la ligne d’en-tête.',
          options: [
            { label: '`<thead>`', correct: true },
            { label: '`<tbody>`' },
            { label: '`<head>`' },
            { label: '`<th>`' },
          ],
        },
        {
          question:
            'Où est l’erreur dans `<thead><tr><th>Produit</th><th>Prix</th></tr></tbody>` ?',
          explanation:
            'Souviens-toi de la leçon sur les balises : une balise fermante doit aller avec sa balise ouvrante.',
          options: [
            { label: 'La partie ouverte n’est pas fermée par la bonne balise', correct: true },
            { label: 'Il faut `<td>` à la place de `<th>`' },
            { label: 'Il manque un `<br>`' },
          ],
        },
        {
          question: 'Où range-t-on les lignes de données ?',
          explanation: 'La troisième étape compare le tableau à une page.',
          options: [
            { label: 'Dans `<tbody>`', correct: true },
            { label: 'Dans `<thead>`' },
            { label: 'Dans `<th>`' },
          ],
        },
        {
          question: 'Comment le navigateur affiche-t-il `<th>`, sans CSS ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'En gras et centré', correct: true },
            { label: 'En rouge' },
            { label: 'En italique' },
          ],
        },
        {
          question: 'Pourquoi utiliser `<th>` plutôt que de mettre le texte en gras ?',
          explanation: 'La dernière étape parle des lecteurs d’écran.',
          options: [
            { label: 'Il dit que la case est un titre de colonne', correct: true },
            { label: 'Il rend le tableau plus rapide' },
            { label: 'Il ajoute des bordures' },
          ],
        },
      ],
    },

    // 4
    {
      slug: 'fusionner-des-cases',
      kind: 'lecon',
      title: 'Fusionner des cases',
      steps: [
        {
          type: 'explication',
          content:
            'Parfois, une case doit s’étendre sur **plusieurs colonnes** ou **plusieurs lignes**, comme dans un emploi du temps. On utilise deux attributs : `colspan` et `rowspan`.',
        },
        {
          type: 'explication',
          content:
            '`colspan="2"` fait qu’une case prend la place de **2 colonnes**, de *column span* (étendue en colonnes). Elle s’étale vers la droite.',
        },
        {
          type: 'exemple',
          content: 'La récréation occupe toute la largeur :',
          code: `<table>
  <tr><th>Heure</th><th>Lundi</th><th>Mardi</th></tr>
  <tr><td>8 h</td><td>Maths</td><td>Français</td></tr>
  <tr><td>10 h</td><td colspan="2">Récréation</td></tr>
</table>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`rowspan="2"` fait qu’une case prend la place de **2 lignes**, de *row span* (étendue en lignes). Elle s’étale vers le bas. Dans la ligne suivante, on écrit donc **une case de moins**.',
        },
        {
          type: 'exemple',
          content: 'Le sport dure deux heures, de 8 h à 10 h :',
          code: `<table>
  <tr><td>8 h</td><td rowspan="2">Sport</td><td>Maths</td></tr>
  <tr><td>9 h</td><td>Anglais</td></tr>
</table>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Compte toujours les cases : chaque ligne doit couvrir le même nombre de colonnes, en comptant les cases fusionnées.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour que « Récréation » prenne 3 colonnes : `<td ___="3">Récréation</td>`',
          explanation:
            'La deuxième et la quatrième étape présentent deux attributs : l’un s’étale vers la droite, l’autre vers le bas.',
          options: [
            { label: '`colspan`', correct: true },
            { label: '`rowspan`' },
            { label: '`span`' },
            { label: '`cols`' },
          ],
        },
        {
          question: 'Que fait `<td rowspan="2">Sport</td>` ?',
          explanation: 'Relis la quatrième étape et l’exemple qui la suit.',
          options: [
            { label: 'La case occupe 2 lignes', correct: true },
            { label: 'La case occupe 2 colonnes' },
            { label: 'Le texte est écrit 2 fois' },
          ],
        },
        {
          question:
            'Le tableau a 3 colonnes. Pourquoi cette ligne est-elle trop courte ? `<tr><td>10 h</td><td>Récréation</td></tr>`',
          explanation: 'Relis la dernière étape : compte les colonnes couvertes par la ligne.',
          options: [
            { label: 'La case « Récréation » devrait couvrir 2 colonnes', correct: true },
            { label: 'Il manque une case `<th>`' },
            { label: 'Il faut `rowspan="3"`' },
          ],
        },
        {
          question: 'Une case a `rowspan="2"`. Dans la ligne suivante, combien de cases écrit-on ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Une de moins que d’habitude', correct: true },
            { label: 'Une de plus' },
            { label: 'Le même nombre' },
          ],
        },
        {
          question: 'Où s’écrit l’attribut `colspan` ?',
          explanation:
            'Souviens-toi de la leçon sur les attributs : ils ont toujours la même place.',
          options: [
            { label: 'Dans la balise ouvrante de la case', correct: true },
            { label: 'Dans la balise fermante de la case' },
            { label: 'Dans `<table>` seulement' },
          ],
        },
      ],
    },

    // 5
    {
      slug: 'les-formulaires',
      kind: 'lecon',
      title: 'Les formulaires',
      steps: [
        {
          type: 'explication',
          content:
            'Un **formulaire** permet au visiteur d’**envoyer** des informations : s’inscrire au club, commander un pagne, poser une question. Il s’écrit avec `<form>`, qui entoure tous les champs.',
        },
        {
          type: 'exemple',
          content: 'Un formulaire vide, avec ses deux attributs principaux :',
          code: `<form action="/inscription" method="post">
  <!-- Les champs du formulaire -->
</form>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`action` indique **où** envoyer les données : une adresse du **serveur** (l’ordinateur qui héberge le site), comme `/inscription`. Le programme qui se trouve à cette adresse reçoit les données.',
        },
        {
          type: 'explication',
          content:
            '`method` indique **comment** les envoyer. Avec `get`, les données s’affichent dans l’adresse de la page : bien pour une recherche. Avec `post`, elles ne s’affichent pas dans l’adresse : à utiliser pour une inscription ou un mot de passe. Attention, `post` ne protège pas les données : c’est la connexion sécurisée du site (`https://`) qui les protège.',
        },
        {
          type: 'explication',
          content:
            'HTML ne fait que **construire** le formulaire. Recevoir et enregistrer les données est le travail du serveur, avec d’autres langages. Dans ce cours, on se concentre sur la construction.',
        },
      ],
      quiz: [
        {
          question:
            'Quel code ouvre un formulaire qui envoie ses données à l’adresse `/inscription` du serveur ?',
          explanation:
            'Relis la troisième étape : elle présente l’attribut qui indique la destination.',
          options: [
            { label: '`<form action="/inscription">`', correct: true },
            { label: '`<form href="/inscription">`' },
            { label: '`<form src="/inscription">`' },
            { label: '`<a action="/inscription">`' },
          ],
        },
        {
          question:
            'Complète pour une inscription avec un mot de passe : `<form action="/inscription" method="___">`',
          explanation:
            'La quatrième étape compare les deux méthodes et dit quand utiliser chacune.',
          options: [
            { label: '`post`', correct: true },
            { label: '`get`' },
            { label: '`secret`' },
            { label: '`send`' },
          ],
        },
        {
          question: 'Où est l’erreur dans `<form action="/inscription" method="post"> … </from>` ?',
          explanation:
            'Revois la leçon « Les balises et les éléments » du niveau débutant : comment s’écrit une balise fermante ?',
          options: [
            { label: 'La balise fermante est mal écrite', correct: true },
            { label: 'Il manque l’attribut `method`' },
            { label: '`action` doit être dans la balise fermante' },
          ],
        },
        {
          question: 'À quoi sert un formulaire ?',
          explanation: 'La première étape donne des exemples d’usage.',
          options: [
            { label: 'À permettre au visiteur d’envoyer des informations', correct: true },
            { label: 'À afficher un tableau de prix' },
            { label: 'À ajouter une image' },
          ],
        },
        {
          question: 'Qui enregistre les données envoyées par un formulaire ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Le serveur', correct: true },
            { label: 'Le code HTML de la page' },
            { label: 'Le titre de l’onglet' },
          ],
        },
        {
          question: 'Avec la méthode `get`, où apparaissent les données envoyées ?',
          explanation: 'La quatrième étape décrit les deux méthodes.',
          options: [
            { label: 'Dans l’adresse de la page', correct: true },
            { label: 'Nulle part' },
            { label: 'Dans le titre de l’onglet' },
          ],
        },
      ],
    },

    // 6
    {
      slug: 'champs-de-texte-et-labels',
      kind: 'lecon',
      title: 'Les champs de texte et les labels',
      steps: [
        {
          type: 'explication',
          content:
            'Le champ le plus simple est `<input>`. Avec `type="text"`, il crée une **zone de saisie** d’une ligne. C’est une balise orpheline : pas de `</input>`.',
        },
        {
          type: 'explication',
          content:
            'L’attribut `name` donne un **nom** au champ. Ce nom accompagne la valeur envoyée au serveur, par exemple `prenom=Kevin`. Sans `name`, la valeur n’est pas envoyée.',
        },
        {
          type: 'exemple',
          content: 'Un champ et son label :',
          code: `<label for="prenom">Ton prénom</label>
<input type="text" id="prenom" name="prenom">`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`<label>` affiche le **texte qui décrit** le champ. Son attribut `for` reprend l’`id` du champ : ils sont alors **reliés**. Toucher le label place le curseur dans le champ, pratique sur un petit écran.',
        },
        {
          type: 'explication',
          content:
            'L’attribut `id` donne un nom **unique** dans la page : deux éléments ne peuvent pas avoir le même `id`. Un champ sans label est difficile à comprendre, surtout avec un lecteur d’écran : mets toujours un label.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour relier le label au champ : `<label ___="ville">Ta ville</label><input type="text" id="ville" name="ville">`',
          explanation: 'La quatrième étape explique comment un label et un champ sont reliés.',
          options: [
            { label: '`for`', correct: true },
            { label: '`name`' },
            { label: '`href`' },
            { label: '`id`' },
          ],
        },
        {
          question: 'Quel code crée un champ de saisie d’une ligne ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`<input type="text" name="ville">`', correct: true },
            { label: '`<input>Ville</input>`' },
            { label: '`<text name="ville">`' },
            { label: '`<label type="text">`' },
          ],
        },
        {
          question:
            'Pourquoi la valeur de ce champ n’est-elle pas envoyée ? `<input type="text" id="nom">`',
          explanation: 'La deuxième étape dit ce qui accompagne la valeur envoyée.',
          options: [
            { label: 'Il n’a pas d’attribut `name`', correct: true },
            { label: 'Il n’a pas de `</input>`' },
            { label: 'Son `type` est faux' },
          ],
        },
        {
          question:
            'Où est le problème ? `<input type="text" id="nom" name="nom"><input type="text" id="nom" name="prenom">`',
          explanation: 'La dernière étape dit ce qu’un `id` doit être dans la page.',
          options: [
            { label: 'Deux champs ont le même `id`', correct: true },
            { label: 'Il manque `</input>`' },
            { label: 'Les deux `name` devraient être identiques' },
          ],
        },
        {
          question: 'Que se passe-t-il quand on touche un label bien relié à son champ ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Le curseur va dans le champ', correct: true },
            { label: 'Le formulaire est envoyé' },
            { label: 'Le label disparaît' },
          ],
        },
      ],
    },

    // 7
    {
      slug: 'types-de-champs',
      kind: 'lecon',
      title: 'Les types de champs',
      steps: [
        {
          type: 'explication',
          content:
            'L’attribut `type` adapte le champ à ce qu’on attend. Sur téléphone, il affiche souvent un **clavier adapté** : chiffres, arobase…',
        },
        {
          type: 'exemple',
          content: 'Une adresse e-mail, un numéro de téléphone, un nombre :',
          code: `<input type="email" name="email">
<input type="tel" name="telephone">
<input type="number" name="age">`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`email` vérifie que l’adresse a une forme valide (avec un `@`) ; sur téléphone, le clavier est souvent adapté. Sur beaucoup de téléphones, `tel` affiche un pavé pour écrire un numéro comme `+243 81 000 00 00`, mais il ne vérifie pas le numéro : le niveau difficile y reviendra. `number` refuse d’envoyer ce qui n’est pas un nombre.',
        },
        {
          type: 'exemple',
          content: 'Un mot de passe et une date :',
          code: `<input type="password" name="motdepasse">
<input type="date" name="naissance">`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`password` cache les caractères tapés derrière des points. `date` ouvre en général un petit calendrier pour choisir le jour. Si un type n’est pas reconnu, le navigateur affiche un simple champ texte.',
        },
      ],
      quiz: [
        {
          question:
            'Complète avec le type le plus adapté au numéro de Patient : `<input type="___" name="telephone">`',
          explanation:
            'La troisième étape dit quel type affiche un pavé de chiffres pour un numéro.',
          options: [
            { label: '`tel`', correct: true },
            { label: '`password`' },
            { label: '`phone`' },
            { label: '`date`' },
          ],
        },
        {
          question: 'Quel champ cache les caractères tapés ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`<input type="password" name="code">`', correct: true },
            { label: '`<input type="text" name="code">`' },
            { label: '`<input type="secret" name="code">`' },
          ],
        },
        {
          question: 'Qu’affiche le navigateur pour `<input type="date" name="match">` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'Un champ avec un petit calendrier', correct: true },
            { label: 'Un champ caché' },
            { label: 'La date du jour, en texte' },
          ],
        },
        {
          question: 'Grâce écrit `<input type="nombre" name="age">`. Que se passe-t-il ?',
          explanation: 'La dernière étape dit ce que fait le navigateur avec un type inconnu.',
          options: [
            { label: 'Un simple champ texte s’affiche', correct: true },
            { label: 'La page ne s’affiche plus' },
            { label: 'Le champ disparaît' },
          ],
        },
        {
          question:
            'Pourquoi choisir `type="email"` plutôt que `type="text"` pour une adresse e-mail ?',
          explanation: 'La troisième étape dit ce que fait ce type.',
          options: [
            { label: 'Il vérifie le format et affiche un clavier adapté', correct: true },
            { label: 'Il envoie un e-mail tout seul' },
            { label: 'Il cache l’adresse' },
          ],
        },
      ],
    },

    // 8
    {
      slug: 'boutons-radio',
      kind: 'lecon',
      title: 'Un seul choix : les boutons radio',
      steps: [
        {
          type: 'explication',
          content:
            'Quand le visiteur doit choisir **une seule** réponse parmi plusieurs, on utilise des **boutons radio** : `<input type="radio">`. Comme les boutons d’une vieille radio : en enfoncer un fait ressortir l’autre.',
        },
        {
          type: 'exemple',
          content: 'Le poste préféré, au FC Matonge :',
          code: `<input type="radio" id="gardien" name="poste" value="gardien">
<label for="gardien">Gardien</label>
<input type="radio" id="attaquant" name="poste" value="attaquant">
<label for="attaquant">Attaquant</label>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Le secret : tous les boutons d’un même groupe ont le **même `name`**. C’est ce qui fait qu’un seul peut être coché à la fois.',
        },
        {
          type: 'explication',
          content:
            '`value` donne la valeur envoyée au serveur quand ce bouton est choisi : ici `poste=gardien`. Chaque bouton a son propre `id`, pour son label.',
        },
        {
          type: 'explication',
          content:
            'L’attribut `checked` coche un bouton **à l’avance** : `<input type="radio" name="poste" value="gardien" checked>`. Il n’a pas besoin de valeur.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour que les deux boutons soient dans le même groupe : `<input type="radio" name="taille" value="m"><input type="radio" name="___" value="l">`',
          explanation: 'Relis la troisième étape, qui donne le secret des groupes de boutons.',
          options: [
            { label: '`taille`', correct: true },
            { label: '`l`' },
            { label: '`radio`' },
            { label: '`taille2`' },
          ],
        },
        {
          question:
            'Pourquoi peut-on cocher les deux ? `<input type="radio" name="plat1" value="fufu"><input type="radio" name="plat2" value="pondu">`',
          explanation: 'La troisième étape dit ce qui relie les boutons d’un même groupe.',
          options: [
            { label: 'Les deux boutons n’ont pas le même `name`', correct: true },
            { label: 'Il manque l’attribut `checked`' },
            { label: 'Il manque un label' },
          ],
        },
        {
          question:
            'Le visiteur choisit `<input type="radio" name="poste" value="gardien">`. Qu’est-ce qui est envoyé ?',
          explanation: 'La quatrième étape montre ce qui part vers le serveur.',
          options: [
            { label: '`poste=gardien`', correct: true },
            { label: '`gardien=poste`' },
            { label: '`radio=gardien`' },
          ],
        },
        {
          question: 'Quel code coche le bouton « Fufu » à l’avance ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`<input type="radio" name="plat" value="fufu" checked>`', correct: true },
            { label: '`<input type="radio" name="plat" value="checked">`' },
            { label: '`<input type="checked" name="plat" value="fufu">`' },
          ],
        },
        {
          question: 'Quand utilise-t-on des boutons radio ?',
          explanation: 'Relis la première étape et l’image de la vieille radio.',
          options: [
            { label: 'Pour un seul choix parmi plusieurs', correct: true },
            { label: 'Pour écrire un long texte' },
            { label: 'Pour plusieurs choix à la fois' },
          ],
        },
      ],
    },

    // 9
    {
      slug: 'cases-a-cocher',
      kind: 'lecon',
      title: 'Plusieurs choix : les cases à cocher',
      steps: [
        {
          type: 'explication',
          content:
            'Quand le visiteur peut choisir **plusieurs** réponses, on utilise des **cases à cocher** : `<input type="checkbox">`. Chaque case se coche et se décoche sans toucher aux autres.',
        },
        {
          type: 'exemple',
          content: 'Christelle commande au restaurant : elle peut prendre plusieurs plats.',
          code: `<input type="checkbox" id="fufu" name="plats" value="fufu">
<label for="fufu">Fufu</label>
<input type="checkbox" id="liboke" name="plats" value="liboke">
<label for="liboke">Liboke</label>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Comme pour les boutons radio, `value` donne la valeur envoyée, et chaque case a son `id` pour son label. Seules les cases **cochées** sont envoyées.',
        },
        {
          type: 'explication',
          content:
            'Une case seule sert aussi pour un **oui ou non** : « J’accepte le règlement du club ». Si elle est cochée, sa valeur part ; sinon, rien n’est envoyé.',
        },
        {
          type: 'explication',
          content:
            'Radio ou case à cocher ? Demande-toi : « Le visiteur peut-il choisir plusieurs réponses ? » Si oui, des cases à cocher. Si une seule, des boutons radio.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour que Christelle puisse choisir plusieurs plats : `<input type="___" name="plats" value="pondu">`',
          explanation: 'Relis la première étape, puis la question de la dernière étape.',
          options: [
            { label: '`checkbox`', correct: true },
            { label: '`radio`' },
            { label: '`text`' },
            { label: '`plats`' },
          ],
        },
        {
          question:
            'Awa coche « Fufu » mais pas « Liboke ». Qu’est-ce qui est envoyé ? `<input type="checkbox" name="plats" value="fufu"><input type="checkbox" name="plats" value="liboke">`',
          explanation: 'La troisième étape dit quelles cases sont envoyées.',
          options: [
            { label: 'Seulement `plats=fufu`', correct: true },
            { label: '`plats=fufu` et `plats=liboke`' },
            { label: 'Rien du tout' },
          ],
        },
        {
          question: 'Quel code crée une case « J’accepte le règlement » avec son label ?',
          explanation: 'Relis l’exemple de la deuxième étape : la balise, le type et le label.',
          options: [
            {
              label:
                '`<input type="checkbox" id="regle" name="regle"><label for="regle">J’accepte le règlement</label>`',
              correct: true,
            },
            { label: '`<checkbox id="regle">J’accepte le règlement</checkbox>`' },
            { label: '`<input type="checkbox">J’accepte le règlement</input>`' },
          ],
        },
        {
          question: 'Quel choix demande des cases à cocher ?',
          explanation: 'Pose-toi la question de la dernière étape.',
          options: [
            { label: 'Les langues que parle Awa', correct: true },
            { label: 'La commune où elle habite' },
            { label: 'Son poste préféré dans l’équipe' },
          ],
        },
        {
          question: 'Une case non cochée envoie-t-elle sa valeur ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Non', correct: true },
            { label: 'Oui, toujours' },
            { label: 'Oui, avec la valeur « non »' },
          ],
        },
      ],
    },

    // 10
    {
      slug: 'listes-deroulantes',
      kind: 'lecon',
      title: 'Les listes déroulantes',
      steps: [
        {
          type: 'explication',
          content:
            'Quand il y a beaucoup de choix, une **liste déroulante** prend moins de place que des boutons radio. Elle s’écrit avec `<select>`, et chaque choix avec `<option>`.',
        },
        {
          type: 'exemple',
          content: 'Choisir sa commune de Kinshasa :',
          code: `<label for="commune">Ta commune</label>
<select id="commune" name="commune">
  <option value="gombe">Gombe</option>
  <option value="limete">Limete</option>
  <option value="matete">Matete</option>
</select>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Le `name` est sur le `<select>`, la `value` sur chaque `<option>`. Si Kevin choisit Limete, le serveur reçoit `commune=limete`. Le texte entre `<option>` et `</option>` est ce que le visiteur lit.',
        },
        {
          type: 'explication',
          content:
            'Par défaut, le premier choix est sélectionné. Pour en sélectionner un autre à l’avance, ajoute `selected` : `<option value="matete" selected>Matete</option>`.',
        },
        {
          type: 'explication',
          content:
            'Sur téléphone, la liste s’ouvre souvent en grand et se touche facilement. Relie toujours un label au `<select>`, comme pour un champ.',
        },
      ],
      quiz: [
        {
          question: 'Complète : `<select name="commune">___Ngaliema</option></select>`',
          explanation:
            'Relis la première étape : elle dit avec quelle balise s’écrit chaque choix.',
          options: [
            { label: '`<option value="ngaliema">`', correct: true },
            { label: '`<li value="ngaliema">`' },
            { label: '`<select value="ngaliema">`' },
          ],
        },
        {
          question:
            'Kevin choisit « Limete » dans `<select name="commune"><option value="gombe">Gombe</option><option value="limete">Limete</option></select>`. Que reçoit le serveur ?',
          explanation: 'La troisième étape dit où se trouvent le nom et la valeur.',
          options: [
            { label: '`commune=limete`', correct: true },
            { label: '`limete=commune`' },
            { label: '`select=Limete`' },
          ],
        },
        {
          question:
            'Dans un formulaire, pourquoi ce choix ne sera-t-il pas envoyé ? `<select><option value="gombe">Gombe</option></select>`',
          explanation:
            'Souviens-toi de la leçon sur les champs de texte : sans un certain attribut, rien n’est envoyé.',
          options: [
            { label: 'Le `<select>` n’a pas de `name`', correct: true },
            { label: 'Il faut `type="select"`' },
            { label: 'Les `<option>` doivent être hors du `<select>`' },
          ],
        },
        {
          question: 'Quel code sélectionne « Matete » à l’avance ?',
          explanation:
            'Relis la quatrième étape : l’attribut n’a pas le même nom que pour les boutons radio.',
          options: [
            { label: '`<option value="matete" selected>Matete</option>`', correct: true },
            { label: '`<option value="matete" checked>Matete</option>`' },
            { label: '`<option value="selected">Matete</option>`' },
          ],
        },
        {
          question: 'Sans attribut particulier, quel choix est sélectionné au départ ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Le premier', correct: true },
            { label: 'Le dernier' },
            { label: 'Aucun' },
          ],
        },
      ],
    },

    // 11
    {
      slug: 'zone-de-texte-et-bouton',
      kind: 'lecon',
      title: 'Zone de texte et bouton',
      steps: [
        {
          type: 'explication',
          content:
            'Pour un **long texte** (un message, une question), un champ d’une ligne est trop petit. On utilise `<textarea>`, une zone de plusieurs lignes. Elle a une balise fermante : `</textarea>`.',
        },
        {
          type: 'exemple',
          content: '`rows` donne le nombre de lignes visibles :',
          code: `<label for="message">Ton message</label>
<textarea id="message" name="message" rows="4"></textarea>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Le texte écrit **entre** `<textarea>` et `</textarea>` apparaît déjà dans la zone. En général, on la laisse vide.',
        },
        {
          type: 'exemple',
          content: 'Pour envoyer le formulaire, il faut un **bouton** :',
          code: '<button type="submit">Envoyer</button>',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`<button type="submit">` envoie le formulaire vers l’adresse de `action`. Son texte dit ce qui va se passer : « Envoyer », « S’inscrire », « Commander ». Avec `type="button"`, le bouton n’envoie rien : il servira plus tard avec JavaScript.',
        },
      ],
      quiz: [
        {
          question: 'Quel code crée une zone pour écrire un long message ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`<textarea name="message"></textarea>`', correct: true },
            { label: '`<input type="textarea" name="message">`' },
            { label: '`<text name="message"></text>`' },
          ],
        },
        {
          question:
            'Complète le bouton qui envoie le formulaire : `<button type="___">S’inscrire</button>`',
          explanation: 'La dernière étape compare deux types de bouton.',
          options: [
            { label: '`submit`', correct: true },
            { label: '`button`' },
            { label: '`send`' },
            { label: '`post`' },
          ],
        },
        {
          question:
            'Pourquoi « Écris ici » apparaît-il déjà dans la zone ? `<textarea name="message">Écris ici</textarea>`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Il est écrit entre les deux balises', correct: true },
            { label: 'Il manque l’attribut `rows`' },
            { label: '`<textarea>` est une balise orpheline' },
          ],
        },
        {
          question: 'À quoi sert `rows="4"` dans `<textarea>` ?',
          explanation: 'Relis l’exemple de la deuxième étape.',
          options: [
            { label: 'À afficher 4 lignes', correct: true },
            { label: 'À limiter le message à 4 mots' },
            { label: 'À envoyer le message 4 fois' },
          ],
        },
        {
          question: 'Quel texte de bouton est le plus clair pour une commande de pagnes ?',
          explanation: 'La dernière étape dit ce que le texte d’un bouton doit annoncer.',
          options: [
            { label: 'Commander', correct: true },
            { label: 'OK' },
            { label: 'Cliquer' },
            { label: 'Bouton' },
          ],
        },
      ],
    },

    // 12
    {
      slug: 'aider-a-bien-remplir',
      kind: 'lecon',
      title: 'Aider le visiteur à bien remplir',
      steps: [
        {
          type: 'explication',
          content:
            'Quelques attributs aident le visiteur à remplir le formulaire **sans erreur**. Le navigateur les vérifie **avant** l’envoi et affiche un message si quelque chose ne va pas.',
        },
        {
          type: 'exemple',
          content:
            '`required` rend un champ **obligatoire** : impossible d’envoyer le formulaire s’il est vide.',
          code: '<input type="text" name="nom" required>',
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content:
            '`placeholder` affiche un **exemple** en gris dans le champ vide. Il disparaît dès qu’on écrit.',
          code: '<input type="email" name="email" placeholder="awa@exemple.cd">',
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content:
            '`min` et `max` fixent la plus petite et la plus grande valeur acceptée. Ici, le club accepte les joueurs de 6 à 18 ans.',
          code: '<input type="number" name="age" min="6" max="18">',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Attention : `placeholder` ne remplace **pas** le label, car il disparaît pendant la saisie. Et la vérification du navigateur peut être contournée : le serveur doit **toujours** vérifier à nouveau.',
        },
      ],
      quiz: [
        {
          question:
            'Complète pour rendre le nom obligatoire : `<input type="text" name="nom" ___>`',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`required`', correct: true },
            { label: '`placeholder`' },
            { label: '`min`' },
            { label: '`checked`' },
          ],
        },
        {
          question: 'Quel champ accepte seulement un âge de 6 à 18 ans ?',
          explanation: 'La quatrième étape présente les deux attributs et leur rôle.',
          options: [
            { label: '`<input type="number" name="age" min="6" max="18">`', correct: true },
            { label: '`<input type="number" name="age" min="18" max="6">`' },
            { label: '`<input type="text" name="age" placeholder="6 à 18">`' },
          ],
        },
        {
          question:
            'Merveille n’a mis qu’un `placeholder`, sans label : `<input type="text" name="ville" placeholder="Ta ville">`. Quel est le problème ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: 'L’indication disparaît dès qu’on commence à écrire', correct: true },
            { label: 'Le champ ne sera pas envoyé' },
            { label: 'Le texte s’affiche en rouge' },
          ],
        },
        {
          question: 'Quand le navigateur vérifie-t-il un champ `required` ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: 'Avant d’envoyer le formulaire', correct: true },
            { label: 'Après l’envoi, sur le serveur' },
            { label: 'Jamais' },
          ],
        },
        {
          question: 'La vérification du navigateur suffit-elle ?',
          explanation: 'La dernière étape parle d’une vérification qu’on peut contourner.',
          options: [
            { label: 'Non, le serveur doit aussi vérifier', correct: true },
            { label: 'Oui, toujours' },
            { label: 'Oui, si le champ est obligatoire' },
          ],
        },
      ],
    },

    // 13
    {
      slug: 'div-et-span',
      kind: 'lecon',
      title: 'Les conteneurs : div et span',
      steps: [
        {
          type: 'explication',
          content:
            'Parfois, on veut **regrouper** des éléments sans leur donner de sens particulier, par exemple pour les mettre en forme ensemble avec CSS. HTML propose deux conteneurs neutres : `<div>` et `<span>`.',
        },
        {
          type: 'exemple',
          content: '`<div>`, de *division*, regroupe des **blocs** : titres, paragraphes, listes.',
          code: `<div>
  <h2>Kevin</h2>
  <p>Attaquant, 12 buts cette saison.</p>
</div>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Un `<div>` est un élément de **bloc** : il commence sur une nouvelle ligne et prend toute la largeur, comme `<p>` ou `<h1>`.',
        },
        {
          type: 'exemple',
          content: '`<span>` entoure un petit morceau de texte, **dans** une ligne :',
          code: '<p>Prix : <span>25 000 FC</span></p>',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Un `<span>` est un élément **en ligne** : il reste dans le texte, sans aller à la ligne, comme `<strong>` ou `<a>`. `<div>` et `<span>` n’ont aucun sens particulier. À part le passage à la ligne du `<div>`, ils ne changent rien à l’affichage : ils servent de repères pour CSS.',
        },
        {
          type: 'explication',
          content:
            'Utilise-les **seulement** quand aucune autre balise ne convient : pour un mot important, `<strong>` reste le bon choix.',
        },
      ],
      quiz: [
        {
          question: 'Quel code regroupe le titre et le paragraphe de la fiche d’une joueuse ?',
          explanation:
            'La deuxième et la cinquième étape disent quel conteneur regroupe des blocs, et lequel reste dans une ligne.',
          options: [
            { label: '`<div><h2>Grâce</h2><p>Gardienne</p></div>`', correct: true },
            { label: '`<span><h2>Grâce</h2><p>Gardienne</p></span>`' },
            { label: '`<h2><div>Grâce</div></h2><p>Gardienne</p>`' },
          ],
        },
        {
          question:
            'Complète pour entourer seulement le prix, sans aller à la ligne : `<p>Prix : ___25 000 FC</span></p>`',
          explanation:
            'Relis la quatrième et la cinquième étape : un des conteneurs reste dans la ligne.',
          options: [{ label: '`<span>`', correct: true }, { label: '`<div>`' }, { label: '`<p>`' }],
        },
        {
          question:
            'Jonathan écrit `<p>C’est <span>très important</span> !</p>` pour un passage important. Quelle balise conviendrait mieux que `<span>` ?',
          explanation: 'Relis la dernière étape.',
          options: [
            { label: '`<strong>`', correct: true },
            { label: '`<div>`' },
            { label: '`<h1>`' },
          ],
        },
        {
          question: 'Sans CSS, `<span>` change-t-il l’apparence du texte ?',
          explanation: 'Relis la cinquième étape.',
          options: [
            { label: 'Non', correct: true },
            { label: 'Oui, il le met en gras' },
            { label: 'Oui, il le met en couleur' },
          ],
        },
        {
          question: 'Lequel est un élément en ligne ?',
          explanation:
            'La troisième et la cinquième étape comparent les éléments de bloc et les éléments en ligne.',
          options: [
            { label: '`<span>`', correct: true },
            { label: '`<div>`' },
            { label: '`<p>`' },
            { label: '`<h1>`' },
          ],
        },
      ],
    },

    // 14
    {
      slug: 'classes-et-identifiants',
      kind: 'lecon',
      title: 'Classes et identifiants',
      steps: [
        {
          type: 'explication',
          content:
            'Pour que CSS (et plus tard JavaScript) retrouve un élément, on lui donne un **nom** avec un attribut : `id` ou `class`.',
        },
        {
          type: 'explication',
          content:
            '`id` donne un nom **unique** : un seul élément de la page peut le porter. Par exemple, `id="inscription"` pour le formulaire d’inscription.',
        },
        {
          type: 'exemple',
          content: '`class` donne un nom de **groupe** : plusieurs éléments peuvent le porter.',
          code: `<p class="prix">Pagne wax : 25 000 FC</p>
<p class="prix">Pagne java : 15 000 FC</p>
<p id="promo" class="prix important">Super wax : 30 000 FC</p>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Un élément peut avoir **plusieurs classes**, séparées par des espaces : `class="prix important"`. Il peut aussi avoir à la fois un `id` et une `class`.',
        },
        {
          type: 'explication',
          content:
            'Choisis des noms **clairs**, qui disent ce qu’est l’élément : `prix`, `menu`, `joueur`. Pas d’espace dans un nom (il sépare deux classes), et évite les accents : utilise des tirets, comme `fiche-joueur`.',
        },
      ],
      quiz: [
        {
          question:
            'Les fiches de trois joueurs doivent avoir le même style. Quel code écrire pour chacune ?',
          explanation:
            'La deuxième et la troisième étape comparent les deux attributs : l’un est unique, l’autre sert aux groupes.',
          options: [
            { label: '`<div class="joueur">`', correct: true },
            { label: '`<div id="joueur">`' },
            { label: '`<div name="joueur">`' },
          ],
        },
        {
          question:
            'Où est le problème ? `<p id="promo">Pagne wax</p><p id="promo">Pagne java</p>`',
          explanation: 'La deuxième étape dit combien d’éléments peuvent porter un même `id`.',
          options: [
            { label: 'Le même `id` est utilisé deux fois', correct: true },
            { label: 'Il faut écrire `id` dans `</p>`' },
            { label: '`promo` est un mot interdit' },
          ],
        },
        {
          question: 'Complète pour donner les classes `prix` et `important` : `<p class="___">`',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: '`prix important`', correct: true },
            { label: '`prix, important`' },
            { label: '`prix.important`' },
            { label: '`prix;important`' },
          ],
        },
        {
          question: 'Quel nom de classe est le mieux écrit ?',
          explanation: 'La dernière étape donne des règles pour les noms.',
          options: [
            { label: '`fiche-joueur`', correct: true },
            { label: '`fiche joueur`' },
            { label: '`fiche-équipe`' },
          ],
        },
        {
          question: 'Un élément peut-il avoir un `id` et une `class` ?',
          explanation: 'Regarde le troisième paragraphe de l’exemple.',
          options: [
            { label: 'Oui', correct: true },
            { label: 'Non, un seul des deux' },
            { label: 'Seulement un `<div>`' },
          ],
        },
      ],
    },

    // 15
    {
      slug: 'les-ancres',
      kind: 'lecon',
      title: 'Aller à une partie de la page',
      steps: [
        {
          type: 'explication',
          content:
            'Sur une longue page, un lien peut emmener le visiteur **directement** à une partie précise, sans faire défiler. C’est une **ancre**.',
        },
        {
          type: 'exemple',
          content: 'D’abord, donne un `id` à la partie visée :',
          code: '<h2 id="horaires">Horaires des entraînements</h2>',
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content: 'Puis fais un lien vers cet `id`, précédé d’un dièse `#` :',
          code: '<a href="#horaires">Voir les horaires</a>',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Toucher le lien fait **défiler** la page jusqu’au titre. Le texte après `#` doit être **exactement** l’`id` : mêmes lettres, mêmes majuscules.',
        },
        {
          type: 'explication',
          content:
            'On peut aussi viser une partie d’une **autre page** : `contact.html#adresse` ouvre la page contact au niveau de l’élément qui a `id="adresse"`.',
        },
      ],
      quiz: [
        {
          question:
            'Complète le lien vers `<h2 id="tarifs">` : `<a href="___">Voir les tarifs</a>`',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: '`#tarifs`', correct: true },
            { label: '`tarifs`' },
            { label: '`id=tarifs`' },
            { label: '`.tarifs`' },
          ],
        },
        {
          question:
            'Ce lien ne fonctionne pas : `<a href="#Horaires">Horaires</a>`, vers `<h2 id="horaires">`. Pourquoi ?',
          explanation:
            'La quatrième étape dit comment le texte après le dièse doit correspondre à l’`id`.',
          options: [
            { label: 'Une majuscule ne correspond pas', correct: true },
            { label: 'Il manque `target="_blank"`' },
            { label: 'Le `#` est en trop' },
          ],
        },
        {
          question: 'Quel lien ouvre `contact.html` au niveau de l’élément `id="carte"` ?',
          explanation: 'La dernière étape montre comment viser une partie d’une autre page.',
          options: [
            { label: '`<a href="contact.html#carte">Voir la carte</a>`', correct: true },
            { label: '`<a href="#carte.contact.html">Voir la carte</a>`' },
            { label: '`<a href="contact.html" id="carte">Voir la carte</a>`' },
          ],
        },
        {
          question: 'Que fait un lien vers une ancre de la même page ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Il fait défiler la page jusqu’à la partie visée', correct: true },
            { label: 'Il ouvre un nouvel onglet' },
            { label: 'Il recharge la page' },
          ],
        },
        {
          question: 'Quel attribut porte l’élément visé par une ancre ?',
          explanation: 'Relis la deuxième étape.',
          options: [
            { label: '`id`', correct: true },
            { label: '`class`' },
            { label: '`href`' },
            { label: '`name`' },
          ],
        },
      ],
    },

    // 16
    {
      slug: 'listes-imbriquees',
      kind: 'lecon',
      title: 'Les listes imbriquées',
      steps: [
        {
          type: 'explication',
          content:
            'Une liste peut contenir une **autre liste** : c’est une liste **imbriquée**. Pratique pour un menu avec des sous-parties, ou pour un plan.',
        },
        {
          type: 'exemple',
          content: 'Le menu du restaurant de Maman Awa :',
          code: `<ul>
  <li>Plats
    <ul>
      <li>Liboke</li>
      <li>Pondu</li>
    </ul>
  </li>
  <li>Boissons</li>
</ul>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'La règle importante : la sous-liste se place **à l’intérieur d’un `<li>`**, juste après son texte et **avant** son `</li>`. Jamais directement dans le `<ul>`.',
        },
        {
          type: 'explication',
          content:
            'On peut mélanger les sortes de listes : une liste numérotée d’étapes, avec une liste à puces d’ingrédients dans une étape. Le navigateur décale chaque niveau vers la droite.',
        },
        {
          type: 'explication',
          content:
            'L’indentation devient très utile ici : décale chaque niveau de 2 espaces pour voir d’un coup d’œil quelle sous-liste appartient à quel élément.',
        },
      ],
      quiz: [
        {
          question: 'Quel code place correctement la sous-liste des boissons ?',
          explanation: 'Relis la règle de la troisième étape.',
          options: [
            { label: '`<ul><li>Boissons<ul><li>Jus</li></ul></li></ul>`', correct: true },
            { label: '`<ul><li>Boissons</li><ul><li>Jus</li></ul></ul>`' },
            { label: '`<ul><li>Boissons</li></ul><li>Jus</li>`' },
          ],
        },
        {
          question: 'Où est l’erreur dans `<ul><li>Plats</li><ul><li>Fufu</li></ul></ul>` ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'La sous-liste est en dehors du `<li>`', correct: true },
            { label: 'Il faut une liste `<ol>`' },
            { label: 'Il manque un `<br>`' },
          ],
        },
        {
          question: 'Complète : `<ul><li>Boissons<ul><li>Jus</li></ul>___</ul>`',
          explanation:
            'Applique la règle d’or des boîtes : quel élément est encore ouvert à cet endroit ?',
          options: [
            { label: '`</li>`', correct: true },
            { label: '`<li>`' },
            { label: '`</ul>`' },
            { label: '`</ol>`' },
          ],
        },
        {
          question: 'Peut-on mettre une liste à puces dans une liste numérotée ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Oui', correct: true },
            { label: 'Non' },
            { label: 'Seulement dans un `<div>`' },
          ],
        },
        {
          question: 'Pourquoi indenter une liste imbriquée ?',
          explanation: 'Relis la dernière étape.',
          options: [
            {
              label: 'Pour voir quelle sous-liste appartient à quel élément',
              correct: true,
            },
            { label: 'Pour que le navigateur l’affiche' },
            { label: 'Pour la numéroter' },
          ],
        },
      ],
    },

    // 17
    {
      slug: 'recapitulatif',
      kind: 'lecon',
      title: 'Récapitulatif : un formulaire complet',
      steps: [
        {
          type: 'explication',
          content:
            'Récapitulons ce niveau avec la page d’inscription au tournoi de foot du quartier.',
        },
        {
          type: 'exemple',
          content: 'Un tableau avec sa ligne d’en-tête :',
          code: `<table>
  <thead>
    <tr><th>Équipe</th><th>Commune</th></tr>
  </thead>
  <tbody>
    <tr><td>FC Matonge</td><td>Kalamu</td></tr>
  </tbody>
</table>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content: 'Un formulaire avec un champ obligatoire, un champ e-mail et leurs labels :',
          code: `<form action="/tournoi" method="post">
  <label for="equipe">Nom de l’équipe</label>
  <input type="text" id="equipe" name="equipe" required>
  <label for="email">E-mail du capitaine</label>
  <input type="email" id="email" name="email">
</form>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content: 'Dans le même formulaire : un choix unique, une liste déroulante et le bouton.',
          code: `<input type="radio" id="u15" name="categorie" value="u15">
<label for="u15">Moins de 15 ans</label>
<select name="terrain">
  <option value="matonge">Terrain de Matonge</option>
  <option value="lemba">Terrain de Lemba</option>
</select>
<button type="submit">Inscrire l’équipe</button>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Après ce QCM, l’exercice de fin de niveau te demandera de compléter une page du même genre. Relis les leçons si tu hésites.',
        },
      ],
      quiz: [
        {
          question: 'Quel code crée une case d’en-tête de colonne ?',
          explanation: 'Revois la leçon « Les en-têtes de tableau ».',
          options: [
            { label: '`<th>Buts</th>`', correct: true },
            { label: '`<td>Buts</td>`' },
            { label: '`<thead>Buts</thead>`' },
          ],
        },
        {
          question:
            'Complète pour relier le label : `<label for="___">Ta commune</label><select id="commune" name="commune">`',
          explanation: 'Revois la leçon « Les champs de texte et les labels ».',
          options: [
            { label: '`commune`', correct: true },
            { label: '`select`' },
            { label: '`#commune`' },
          ],
        },
        {
          question:
            'On peut cocher les deux catégories en même temps. Pourquoi ? `<input type="radio" name="cat1" value="u15"><input type="radio" name="cat2" value="u17">`',
          explanation: 'Revois la leçon « Un seul choix : les boutons radio ».',
          options: [
            { label: 'Les deux boutons n’ont pas le même `name`', correct: true },
            { label: 'Il manque `required`' },
            { label: 'Il faut un `<select>`' },
          ],
        },
        {
          question: 'Quelle méthode d’envoi pour une inscription avec un mot de passe ?',
          explanation: 'Revois la leçon « Les formulaires ».',
          options: [{ label: '`post`', correct: true }, { label: '`get`' }, { label: '`send`' }],
        },
        {
          question: 'Quel attribut empêche d’envoyer le formulaire si un champ est vide ?',
          explanation: 'Revois la leçon « Aider le visiteur à bien remplir ».',
          options: [
            { label: '`required`', correct: true },
            { label: '`placeholder`' },
            { label: '`value`' },
            { label: '`min`' },
          ],
        },
        {
          question: 'Plusieurs éléments doivent avoir le même style. Quel attribut leur donner ?',
          explanation: 'Revois la leçon « Classes et identifiants ».',
          options: [{ label: '`class`', correct: true }, { label: '`id`' }, { label: '`name`' }],
        },
      ],
    },
  ],

  exercise: {
    title: 'Inscription au club de football',
    instructions: `Complète la page du FC Matonge.
- Dans le tableau des entraînements, ajoute une ligne d’en-tête (Jour, Heure) et une ligne pour le samedi à 9 h.
- Le formulaire envoie ses données avec la méthode \`post\`.
- Ajoute un champ obligatoire pour le nom, avec l’\`id\` \`nom\` et son label, puis un champ pour l’e-mail.
- Ajoute une liste déroulante \`commune\` avec au moins 3 communes, et 2 boutons radio \`poste\` (gardien, joueur de champ).
- Termine par un bouton « Envoyer ».`,
    language: 'html',
    starterCode: `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>FC Matonge</title>
  </head>
  <body>
    <h1>FC Matonge</h1>

    <h2>Entraînements</h2>
    <table>
      <!-- 1. La ligne d’en-tête : Jour, Heure -->
      <tr>
        <td>Mardi</td>
        <td>16 h</td>
      </tr>
      <!-- 2. La ligne du samedi, à 9 h -->
    </table>

    <h2>Inscription</h2>
    <form action="/inscription">
      <!-- 3. Le nom (obligatoire), avec son label -->

      <!-- 4. L’e-mail -->

      <!-- 5. La commune -->

      <!-- 6. Le poste -->

      <!-- 7. Le bouton -->

    </form>
  </body>
</html>
`,
    checks: [
      {
        label: 'Le tableau a une ligne d’en-tête avec au moins 2 cases',
        kind: 'html_element_count',
        selector: 'table th',
        min: 2,
        hint: 'Revois la leçon « Les en-têtes de tableau ».',
      },
      {
        label: 'Le tableau a au moins 3 lignes',
        kind: 'html_element_count',
        selector: 'table tr',
        min: 3,
        hint: 'Chaque ligne du tableau est un élément à part : la ligne d’en-tête, le mardi et le samedi.',
      },
      {
        label: 'Le samedi est ajouté au tableau',
        kind: 'html_element_text',
        selector: 'td',
        text: 'Samedi',
        hint: 'Revois la leçon « Les tableaux » : chaque donnée a sa propre case.',
      },
      {
        label: 'Le formulaire envoie ses données avec la méthode `post`',
        kind: 'html_element_exists',
        selector: 'form[method="post" i]',
        hint: 'Revois la leçon « Les formulaires » : l’attribut s’ajoute dans la balise ouvrante.',
      },
      {
        label: 'Le champ du nom (`id` `nom`) est obligatoire',
        kind: 'html_element_exists',
        selector: 'input#nom[required]',
        hint: 'Revois la leçon « Aider le visiteur à bien remplir ».',
      },
      {
        label: 'Le champ du nom a son label',
        kind: 'html_element_exists',
        selector: 'label[for="nom"]',
        hint: 'Revois la leçon « Les champs de texte et les labels » : le label reprend l’`id` du champ.',
      },
      {
        label: 'Un champ est prévu pour l’e-mail',
        kind: 'html_element_exists',
        selector: 'input[type="email" i]',
        hint: 'Revois la leçon « Les types de champs ».',
      },
      {
        label: 'La liste `commune` propose au moins 3 choix',
        kind: 'html_element_count',
        selector: 'select[name="commune"] option',
        min: 3,
        hint: 'Revois la leçon « Les listes déroulantes ».',
      },
      {
        label: 'Au moins 2 postes au choix, un seul possible à la fois',
        kind: 'html_element_count',
        selector: 'input[type="radio" i][name="poste"]',
        min: 2,
        hint: 'Revois la leçon « Un seul choix : les boutons radio » : regarde le `name`.',
      },
      {
        label: 'Un bouton « Envoyer » termine le formulaire',
        kind: 'html_element_text',
        selector: 'form button',
        text: 'Envoyer',
        hint: 'Revois la leçon « Zone de texte et bouton ».',
      },
    ],
    solution: `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>FC Matonge</title>
  </head>
  <body>
    <h1>FC Matonge</h1>

    <h2>Entraînements</h2>
    <table>
      <tr>
        <th>Jour</th>
        <th>Heure</th>
      </tr>
      <tr>
        <td>Mardi</td>
        <td>16 h</td>
      </tr>
      <tr>
        <td>Samedi</td>
        <td>9 h</td>
      </tr>
    </table>

    <h2>Inscription</h2>
    <form action="/inscription" method="post">
      <label for="nom">Ton nom</label>
      <input type="text" id="nom" name="nom" required>

      <label for="email">Ton e-mail</label>
      <input type="email" id="email" name="email">

      <label for="commune">Ta commune</label>
      <select id="commune" name="commune">
        <option value="kalamu">Kalamu</option>
        <option value="lemba">Lemba</option>
        <option value="ngiri-ngiri">Ngiri-Ngiri</option>
      </select>

      <input type="radio" id="gardien" name="poste" value="gardien">
      <label for="gardien">Gardien</label>
      <input type="radio" id="champ" name="poste" value="champ">
      <label for="champ">Joueur de champ</label>

      <button type="submit">Envoyer</button>
    </form>
  </body>
</html>
`,
  },
})
