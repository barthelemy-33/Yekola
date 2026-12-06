import { defineLevel } from '#services/content/define'

/**
 * Cours HTML, niveau débutant : les bases d'une page web.
 * Fil rouge des exemples : une petite boutique de pagnes à Kinshasa.
 */
export default defineLevel({
  title: 'Les bases d’une page web',
  lessons: [
    // 1
    {
      slug: 'c-est-quoi-html',
      kind: 'intro',
      title: 'C’est quoi HTML ?',
      steps: [
        {
          type: 'explication',
          content:
            'Quand tu ouvres un site sur ton téléphone, ton **navigateur** (Chrome, Firefox, Opera Mini…) télécharge une **page web** et l’affiche. Une page web est un fichier texte, écrit dans des langages que le navigateur comprend.',
        },
        {
          type: 'explication',
          content:
            'Trois langages travaillent ensemble. **HTML** donne la structure et le contenu : titres, textes, listes, liens. **CSS** s’occupe de l’apparence : couleurs, tailles, placement. **JavaScript** rend la page interactive : réagir à un toucher, faire un calcul. Pense à une maison : HTML construit les murs, CSS fait la peinture, JavaScript installe l’électricité.',
        },
        {
          type: 'explication',
          content:
            'HTML veut dire *HyperText Markup Language*. C’est un **langage de balisage** : on entoure le texte de repères, les **balises**, pour dire au navigateur ce qu’est chaque morceau. HTML n’est pas un langage de programmation : il ne fait pas de calcul et ne prend pas de décision.',
        },
        {
          type: 'exemple',
          content:
            'Voici un titre écrit en HTML. `<h1>` est une **balise** : elle annonce le début du titre, et `</h1>` sa fin. L’ensemble, balises et texte, forme un **élément**.',
          code: '<h1>Bienvenue au marché de la Liberté</h1>',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Le texte HTML que tu écris s’appelle le **code source**. Le navigateur le lit et affiche le résultat : à l’écran, on ne voit pas les balises, seulement le texte mis en forme.',
        },
      ],
      quiz: [
        {
          question: 'À quoi sert HTML ?',
          explanation:
            'Chaque langage du web a son rôle : un pour le contenu et la structure, un pour l’apparence, un pour l’interactivité.',
          options: [
            { label: 'À structurer le contenu d’une page web', correct: true },
            { label: 'À choisir les couleurs de la page' },
            { label: 'À faire réagir la page quand on la touche' },
            { label: 'À mettre le site sur Internet' },
          ],
        },
        {
          question: 'Quel langage s’occupe des couleurs et des tailles ?',
          explanation:
            'Reprends la comparaison de la maison : les murs, la peinture et l’électricité ne sont pas faits par le même langage.',
          options: [{ label: 'HTML' }, { label: 'CSS', correct: true }, { label: 'JavaScript' }],
        },
        {
          question: 'Que fait le navigateur ?',
          explanation:
            'Chrome, Firefox et Opera Mini sont des navigateurs : pense à ce qui se passe quand tu ouvres un site.',
          options: [
            { label: 'Il lit le code source et affiche la page', correct: true },
            { label: 'Il écrit le code HTML à ta place' },
            { label: 'Il protège ton téléphone contre les virus' },
          ],
        },
        {
          question: 'Dans <h1>Bienvenue</h1>, comment appelle-t-on <h1> ?',
          explanation:
            'Distingue bien les deux mots de la leçon : l’un désigne seulement le repère entre < et >, l’autre l’ensemble avec le texte.',
          options: [
            { label: 'Une balise', correct: true },
            { label: 'Un élément' },
            { label: 'Un navigateur' },
            { label: 'Un code source' },
          ],
        },
        {
          question: 'HTML est-il un langage de programmation ?',
          explanation:
            'Demande-toi si HTML peut calculer ou prendre une décision, ou s’il décrit seulement le contenu.',
          options: [
            { label: 'Oui, il fait des calculs' },
            { label: 'Non, c’est un langage de balisage', correct: true },
            { label: 'Oui, comme JavaScript' },
          ],
        },
      ],
    },

    // 2
    {
      slug: 'ma-premiere-page',
      kind: 'lecon',
      title: 'Ma première page',
      steps: [
        {
          type: 'explication',
          content:
            'Toute page HTML suit le même **squelette**. Tu l’écriras au début de chaque page : apprends-le une fois, il te servira toujours.',
        },
        {
          type: 'exemple',
          content: 'Le squelette complet d’une page :',
          code: `<!DOCTYPE html>
<html>
  <head>
  </head>
  <body>
    <p>Bonjour Kinshasa !</p>
  </body>
</html>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`<!DOCTYPE html>` est la toute première ligne. Elle dit au navigateur : « ceci est une page HTML moderne ». Ce n’est pas une balise comme les autres : elle ne se ferme pas.',
        },
        {
          type: 'explication',
          content:
            '`<html>` entoure **toute** la page. À l’intérieur, il y a deux parties. `<head>` (la tête) contient des informations sur la page, **invisibles** dans la page elle-même. `<body>` (le corps) contient tout ce qui s’**affiche** : textes, titres, listes…',
        },
        {
          type: 'explication',
          content:
            'On enregistre le fichier avec l’extension **.html**, par exemple `index.html`. C’est le nom habituel de la page d’accueil d’un site.',
        },
      ],
      quiz: [
        {
          question: 'Quelle ligne vient en tout premier dans une page HTML ?',
          explanation:
            'Avant même de lire la page, le navigateur veut savoir quel type de document il ouvre.',
          options: [
            { label: '<!DOCTYPE html>', correct: true },
            { label: '<html>' },
            { label: '<head>' },
            { label: '<body>' },
          ],
        },
        {
          question: 'Où écrit-on le texte qui s’affiche dans la page ?',
          explanation:
            'Une partie contient des informations sur la page, l’autre son contenu visible. Pense à la tête et au corps.',
          options: [
            { label: 'Dans <body>', correct: true },
            { label: 'Dans <head>' },
            { label: 'Avant <!DOCTYPE html>' },
          ],
        },
        {
          question: 'Quelle balise entoure toute la page ?',
          explanation:
            'Cette balise s’ouvre juste après la première ligne et se ferme tout à la fin du fichier.',
          options: [
            { label: '<html>', correct: true },
            { label: '<body>' },
            { label: '<page>' },
            { label: '<head>' },
          ],
        },
        {
          question: 'Que contient <head> ?',
          explanation:
            'Relis l’étape sur les deux parties de la page : l’une se voit, l’autre non.',
          options: [
            { label: 'Des informations sur la page, invisibles dans la page', correct: true },
            { label: 'Le texte principal de la page' },
            { label: 'Les images de la page' },
          ],
        },
        {
          question: 'Quel nom de fichier convient pour la page d’accueil d’un site ?',
          explanation:
            'Un fichier HTML a une extension précise, et la page d’accueil porte souvent un nom habituel.',
          options: [
            { label: 'index.html', correct: true },
            { label: 'index.txt' },
            { label: 'accueil.doc' },
          ],
        },
      ],
    },

    // 3
    {
      slug: 'titre-onglet-et-accents',
      kind: 'lecon',
      title: 'Le titre de l’onglet et les accents',
      steps: [
        {
          type: 'explication',
          content:
            'Le `<head>` contient des informations utiles au navigateur. Deux sont indispensables : le **titre de l’onglet** et l’**encodage** des caractères, c’est-à-dire la façon de lire les lettres.',
        },
        {
          type: 'exemple',
          content: 'Les deux lignes à mettre dans chaque `<head>` :',
          code: `<head>
  <meta charset="utf-8">
  <title>Boutique de Grâce</title>
</head>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`<title>` donne le texte affiché dans l’**onglet** du navigateur, dans l’historique et dans les résultats de Google. Il ne s’affiche pas dans la page elle-même.',
        },
        {
          type: 'explication',
          content:
            '`<meta charset="utf-8">` dit au navigateur comment lire les lettres. Sans cette ligne, les accents peuvent mal s’afficher : « Ã© » au lieu de « é ». En français, avec é, è, à et ç, elle est indispensable. Écris-la en premier dans le `<head>`.',
        },
        {
          type: 'explication',
          content:
            '`<meta>` n’a pas de balise fermante : c’est une balise **orpheline** (on dit aussi « vide »). Elle n’entoure aucun texte.',
        },
      ],
      quiz: [
        {
          question: 'Où s’affiche le texte de <title> ?',
          explanation:
            'Ce texte n’apparaît pas dans le corps de la page : regarde tout en haut de ton navigateur.',
          options: [
            { label: 'Dans l’onglet du navigateur', correct: true },
            { label: 'En gros, au début de la page' },
            { label: 'En bas de la page' },
          ],
        },
        {
          question: 'Dans quelle partie de la page écrit-on <title> ?',
          explanation:
            'Le titre de l’onglet est une information sur la page, pas un contenu affiché dedans.',
          options: [
            { label: 'Dans <head>', correct: true },
            { label: 'Dans <body>' },
            { label: 'Après </html>' },
          ],
        },
        {
          question: 'À quoi sert <meta charset="utf-8"> ?',
          explanation: 'Sans cette ligne, le navigateur peut mal lire certaines lettres.',
          options: [
            { label: 'À bien afficher les accents et les caractères spéciaux', correct: true },
            { label: 'À afficher la page plus vite' },
            { label: 'À changer la police d’écriture' },
          ],
        },
        {
          question: 'Ta page affiche « cafÃ© » au lieu de « café ». Que manque-t-il sûrement ?',
          explanation:
            'Ces caractères bizarres viennent d’une mauvaise lecture des lettres par le navigateur.',
          options: [
            { label: 'La ligne <meta charset="utf-8">', correct: true },
            { label: 'La balise <title>' },
            { label: 'La ligne <!DOCTYPE html>' },
          ],
        },
        {
          question: 'Quelle écriture de la balise meta est correcte ?',
          explanation:
            'Une balise fermante ne sert qu’à marquer la fin d’un contenu. Regarde si <meta> entoure du texte.',
          options: [
            { label: '<meta charset="utf-8">', correct: true },
            { label: '<meta charset="utf-8"></meta>' },
            { label: '</meta charset="utf-8">' },
          ],
        },
      ],
    },

    // 4
    {
      slug: 'balises-et-elements',
      kind: 'lecon',
      title: 'Les balises et les éléments',
      steps: [
        {
          type: 'explication',
          content:
            'La plupart des balises vont par **deux** : une **balise ouvrante**, comme `<p>`, et une **balise fermante**, comme `</p>`. La fermante a le même nom, avec une **barre oblique** `/` devant.',
        },
        {
          type: 'exemple',
          content: 'Un élément complet : balise ouvrante, contenu, balise fermante.',
          code: '<p>Le pondu est prêt !</p>',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'On peut placer des éléments **à l’intérieur** d’autres éléments : on dit qu’ils sont **imbriqués**. Règle d’or : le dernier ouvert est le premier fermé, comme des boîtes rangées les unes dans les autres.',
        },
        {
          type: 'exemple',
          content:
            'Ici, `<strong>` (qui met un mot en valeur, tu le verras bientôt) est bien fermé **avant** `</p>` :',
          code: '<p>Le fufu est <strong>chaud</strong>.</p>',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Écrire `<p>Le fufu est <strong>chaud.</p></strong>` est une erreur : `</p>` ferme le paragraphe alors que `<strong>` est encore ouvert.',
        },
        {
          type: 'explication',
          content:
            'Les balises s’écrivent en **minuscules** : `<p>`, pas `<P>`. Le navigateur accepte les deux, mais tout le monde suit cette règle pour que le code soit facile à lire.',
        },
      ],
      quiz: [
        {
          question: 'Quelle est la balise fermante de <p> ?',
          explanation:
            'Une balise fermante reprend le nom de la balise, avec un caractère en plus au début.',
          options: [
            { label: '</p>', correct: true },
            { label: '<p/>' },
            { label: '<\\p>' },
            { label: '<p>' },
          ],
        },
        {
          question: 'Comment appelle-t-on l’ensemble <p>Bonjour</p> ?',
          explanation:
            'Une balise n’est qu’un repère ; l’ensemble formé par les repères et le contenu porte un autre nom.',
          options: [
            { label: 'Un élément', correct: true },
            { label: 'Une balise' },
            { label: 'Un navigateur' },
          ],
        },
        {
          question: 'Lequel de ces codes est bien imbriqué ?',
          explanation:
            'Le dernier élément ouvert doit être le premier fermé, comme des boîtes rangées les unes dans les autres.',
          options: [
            { label: '<p>Il fait <strong>chaud</strong></p>', correct: true },
            { label: '<p>Il fait <strong>chaud</p></strong>' },
            { label: '<strong><p>Il fait chaud</strong></p>' },
          ],
        },
        {
          question: 'Quel signe distingue une balise fermante ?',
          explanation: 'Compare <p> et sa balise fermante : un seul caractère change.',
          options: [
            { label: 'La barre oblique /', correct: true },
            { label: 'Le point d’exclamation !' },
            { label: 'Le dièse #' },
          ],
        },
        {
          question: 'Comment écrit-on habituellement les balises ?',
          explanation:
            'Le navigateur comprend toutes les écritures, mais les développeurs suivent une même règle pour que le code soit facile à lire.',
          options: [
            { label: 'En minuscules', correct: true },
            { label: 'En majuscules' },
            { label: 'Avec une majuscule au début' },
          ],
        },
      ],
    },

    // 5
    {
      slug: 'les-titres',
      kind: 'lecon',
      title: 'Les titres',
      steps: [
        {
          type: 'explication',
          content:
            'HTML propose **6 niveaux de titres**, de `<h1>` à `<h6>`. Le « h » vient de *heading*, « titre » en anglais. `<h1>` est le plus important, `<h6>` le moins important.',
        },
        {
          type: 'exemple',
          content: 'Comme dans un journal : un grand titre, des rubriques, puis des articles.',
          code: `<h1>Journal de l’école</h1>
<h2>Sport</h2>
<h3>Victoire de l’équipe des 6e</h3>
<h2>Culture</h2>
<h3>Concours de poésie</h3>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Mets **un seul** `<h1>` par page : c’est le titre principal, comme le nom du journal. Les `<h2>` découpent la page en grandes parties, les `<h3>` découpent une partie `<h2>`, et ainsi de suite.',
        },
        {
          type: 'explication',
          content:
            'Ne saute pas de niveau : après un `<h2>`, utilise un `<h3>`, pas un `<h4>`. Et ne choisis pas un titre pour sa taille : la taille se règle avec CSS. Le niveau d’un titre indique son **importance**.',
        },
      ],
      quiz: [
        {
          question: 'Combien y a-t-il de niveaux de titres en HTML ?',
          explanation: 'Les balises de titre vont d’un numéro à un autre : compte-les.',
          options: [{ label: '6', correct: true }, { label: '3' }, { label: '4' }, { label: '10' }],
        },
        {
          question: 'Quelle balise pour le titre principal de la page ?',
          explanation:
            'Le numéro indique l’importance du titre. Attention aussi à ne pas confondre le titre de la page avec celui de l’onglet.',
          options: [
            { label: '<h1>', correct: true },
            { label: '<h6>' },
            { label: '<title>' },
            { label: '<head>' },
          ],
        },
        {
          question: 'Combien de <h1> conseille-t-on par page ?',
          explanation:
            'Pense au nom d’un journal : il n’apparaît qu’une fois, en haut de la première page.',
          options: [
            { label: 'Un seul', correct: true },
            { label: 'Un par paragraphe' },
            { label: 'Autant qu’on veut' },
            { label: 'Aucun' },
          ],
        },
        {
          question: 'Après un <h2> « Sport », quel titre pour un article de cette rubrique ?',
          explanation: 'Une sous-partie prend le niveau juste en dessous, sans sauter de niveau.',
          options: [{ label: '<h3>', correct: true }, { label: '<h1>' }, { label: '<h5>' }],
        },
        {
          question:
            'Kevin veut un petit texte discret. Il choisit <h6> pour sa petite taille. Est-ce une bonne idée ?',
          explanation:
            'HTML donne le sens du contenu ; l’apparence est le travail d’un autre langage.',
          options: [
            {
              label: 'Non : le niveau d’un titre indique son importance, pas sa taille',
              correct: true,
            },
            { label: 'Oui, <h6> sert à écrire en petit' },
            { label: 'Oui, si le texte est court' },
          ],
        },
      ],
    },

    // 6
    {
      slug: 'les-paragraphes',
      kind: 'lecon',
      title: 'Les paragraphes',
      steps: [
        {
          type: 'explication',
          content:
            'Un **paragraphe** s’écrit avec `<p>`, de l’anglais *paragraph*. Le navigateur laisse un espace entre deux paragraphes.',
        },
        {
          type: 'exemple',
          content: 'Deux paragraphes :',
          code: `<p>Bienvenue à la boutique de Grâce.</p>
<p>Nous vendons des pagnes wax et super wax.</p>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Attention : le navigateur **ignore** les retours à la ligne et les espaces en trop de ton code. Plusieurs espaces deviennent un seul espace, et un retour à la ligne devient un espace.',
        },
        {
          type: 'exemple',
          content:
            'Pour aller à la ligne **dans** un paragraphe (une adresse, un poème), utilise `<br>`, de *break* (coupure). Comme `<meta>`, c’est une balise orpheline : pas de `</br>`.',
          code: `<p>Boutique de Grâce<br>
Avenue du Commerce, Kinshasa<br>
Tél. : +243 81 000 00 00</p>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'N’empile pas les `<br>` pour faire de l’espace entre deux blocs de texte : écris plutôt deux paragraphes. `<br>` sert seulement aux retours à la ligne qui font partie du texte.',
        },
      ],
      quiz: [
        {
          question: 'Quelle balise crée un paragraphe ?',
          explanation: 'Le nom de la balise vient du mot anglais qui veut dire « paragraphe ».',
          options: [
            { label: '<p>', correct: true },
            { label: '<par>' },
            { label: '<br>' },
            { label: '<text>' },
          ],
        },
        {
          question:
            'Dans un même <p>, tu écris deux phrases sur deux lignes de ton code. Que montre le navigateur ?',
          explanation:
            'Le navigateur ne tient pas compte de la mise en page de ton code : il lui faut une balise pour changer de ligne.',
          options: [
            { label: 'Les deux phrases à la suite, sur la même ligne', correct: true },
            { label: 'Les deux phrases sur deux lignes' },
            { label: 'Un message d’erreur' },
          ],
        },
        {
          question: 'Que fait <br> ?',
          explanation: 'Son nom vient du mot anglais break, « coupure ».',
          options: [
            { label: 'Il passe à la ligne dans un texte', correct: true },
            { label: 'Il crée un nouveau paragraphe' },
            { label: 'Il met le texte en gras' },
          ],
        },
        {
          question: 'Quelle écriture de <br> est correcte ?',
          explanation: 'Comme <meta>, cette balise n’entoure aucun texte.',
          options: [{ label: '<br>', correct: true }, { label: '<br></br>' }, { label: '</br>' }],
        },
        {
          question:
            'Pour séparer la présentation de la boutique et ses horaires, que vaut-il mieux faire ?',
          explanation:
            'Une balise découpe le texte en blocs, l’autre ne fait que changer de ligne à l’intérieur d’un bloc.',
          options: [
            { label: 'Écrire deux paragraphes', correct: true },
            { label: 'Mettre plusieurs <br> à la suite' },
            { label: 'Ajouter beaucoup d’espaces' },
          ],
        },
      ],
    },

    // 7
    {
      slug: 'mettre-en-valeur',
      kind: 'lecon',
      title: 'Mettre le texte en valeur',
      steps: [
        {
          type: 'explication',
          content:
            'Pour signaler qu’un mot est **important**, entoure-le de `<strong>`. Le navigateur l’affiche en gras.',
        },
        {
          type: 'exemple',
          content: 'Une promotion à ne pas manquer :',
          code: '<p>Ce samedi : <strong>-20 %</strong> sur tous les pagnes !</p>',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Pour **insister** sur un mot, comme quand tu changes le ton de ta voix, utilise `<em>`, de *emphasis* (insistance). Le navigateur l’affiche en italique.',
        },
        {
          type: 'exemple',
          content: 'Patient insiste pour éviter une erreur d’horaire :',
          code: '<p>Le match commence à 16 h, <em>pas</em> à 17 h.</p>',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Ces balises donnent du **sens**, pas seulement un style. Un **lecteur d’écran** (un logiciel qui lit la page à voix haute pour les personnes aveugles) peut changer de ton sur ces mots. Si tu veux du gras juste pour la décoration, ce sera le travail de CSS.',
        },
      ],
      quiz: [
        {
          question: 'Quelle balise indique qu’un texte est important ?',
          explanation: 'L’une de ces balises signale l’importance, une autre l’insistance.',
          options: [
            { label: '<strong>', correct: true },
            { label: '<em>' },
            { label: '<br>' },
            { label: '<h6>' },
          ],
        },
        {
          question: 'Comment le navigateur affiche-t-il <em>, sans CSS ?',
          explanation:
            'Relis l’exemple du match : pense à la façon habituelle d’écrire un mot sur lequel on insiste.',
          options: [
            { label: 'En italique', correct: true },
            { label: 'En gras' },
            { label: 'Souligné' },
            { label: 'En rouge' },
          ],
        },
        {
          question: 'D’où vient le nom de la balise <em> ?',
          explanation:
            'Le nom vient d’un mot anglais lié à la façon de prononcer un mot avec force.',
          options: [
            { label: 'De emphasis, l’insistance', correct: true },
            { label: 'De empty, vide' },
            { label: 'De email' },
          ],
        },
        {
          question: 'Pourquoi utiliser <strong> plutôt que de chercher seulement du gras ?',
          explanation:
            'Pense aux personnes qui écoutent la page avec un lecteur d’écran au lieu de la regarder.',
          options: [
            { label: 'Parce qu’il dit que le mot est important', correct: true },
            { label: 'Parce qu’il rend la page plus rapide' },
            { label: 'Parce qu’il est obligatoire dans chaque paragraphe' },
          ],
        },
        {
          question: 'Lequel de ces codes est correct ?',
          explanation: 'Vérifie que chaque balise ouverte est fermée, dans le bon ordre.',
          options: [
            { label: '<p>Prix : <strong>5 000 FC</strong></p>', correct: true },
            { label: '<p>Prix : <strong>5 000 FC</p></strong>' },
            { label: '<strong>Prix : 5 000 FC</p>' },
          ],
        },
      ],
    },

    // 8
    {
      slug: 'les-commentaires',
      kind: 'lecon',
      title: 'Les commentaires',
      steps: [
        {
          type: 'explication',
          content:
            'Un **commentaire** est une note que tu laisses dans ton code. Le navigateur l’ignore : il ne s’affiche pas dans la page.',
        },
        {
          type: 'exemple',
          content: 'Un commentaire commence par `<!--` et se termine par `-->` :',
          code: `<!-- Début de la liste des prix -->
<p>Pagne wax : 25 000 FC</p>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'À quoi ça sert ? À expliquer une partie du code, à te rappeler ce qu’il reste à faire, ou à **désactiver** une ligne sans l’effacer.',
        },
        {
          type: 'exemple',
          content: 'Ce paragraphe est désactivé : il reste dans le code, mais ne s’affiche plus.',
          code: '<!-- <p>Promotion terminée</p> -->',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Attention : un commentaire est invisible dans la page, mais **pas secret**. N’importe qui peut afficher le code source d’une page et le lire. N’y écris jamais un mot de passe.',
        },
      ],
      quiz: [
        {
          question: 'Comment commence un commentaire HTML ?',
          explanation:
            'Chaque langage a sa façon d’écrire un commentaire. En HTML, le début ressemble un peu à la première ligne de la page, <!DOCTYPE html>.',
          options: [
            { label: '<!--', correct: true },
            { label: '//' },
            { label: '/*' },
            { label: '<comment>' },
          ],
        },
        {
          question: 'Comment se termine un commentaire HTML ?',
          explanation: 'La fin du commentaire reprend des caractères du début.',
          options: [{ label: '-->', correct: true }, { label: '*/' }, { label: '</comment>' }],
        },
        {
          question: 'Un commentaire s’affiche-t-il dans la page ?',
          explanation:
            'Un commentaire est une note pour les personnes qui lisent le code, pas pour les visiteurs.',
          options: [
            { label: 'Non, le navigateur l’ignore', correct: true },
            { label: 'Oui, en petit' },
            { label: 'Oui, en gris' },
          ],
        },
        {
          question:
            'Christelle veut cacher le mot de passe Wi-Fi de la boutique dans un commentaire. Est-ce sûr ?',
          explanation:
            'Invisible dans la page ne veut pas dire caché : le navigateur télécharge tout le fichier.',
          options: [
            { label: 'Non, tout le monde peut lire le code source', correct: true },
            { label: 'Oui, les commentaires sont secrets' },
            { label: 'Oui, si la page est en ligne' },
          ],
        },
        {
          question: 'Que fait ce code : <!-- <h2>Soldes</h2> --> ?',
          explanation:
            'Tout ce qui se trouve entre le début et la fin d’un commentaire est ignoré, même des balises.',
          options: [
            { label: 'Il désactive le titre sans l’effacer', correct: true },
            { label: 'Il affiche le titre en petit' },
            { label: 'Il supprime le titre du fichier' },
          ],
        },
      ],
    },

    // 9
    {
      slug: 'listes-a-puces',
      kind: 'lecon',
      title: 'Les listes à puces',
      steps: [
        {
          type: 'explication',
          content:
            'Pour une liste où l’ordre n’a pas d’importance, comme une liste de courses, utilise une **liste à puces** : `<ul>`, de *unordered list* (liste non ordonnée).',
        },
        {
          type: 'explication',
          content:
            'Chaque élément de la liste s’écrit avec `<li>`, de *list item* (élément de liste). Les `<li>` se placent **à l’intérieur** du `<ul>`.',
        },
        {
          type: 'exemple',
          content: 'La liste de courses de Merveille pour préparer le pondu :',
          code: `<h2>Courses au marché</h2>
<ul>
  <li>Feuilles de manioc</li>
  <li>Poisson salé</li>
  <li>Huile de palme</li>
</ul>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Le navigateur met une **puce** (un petit rond) devant chaque `<li>` et va à la ligne tout seul. Tu n’as pas besoin d’écrire de tiret ni de `<br>`.',
        },
        {
          type: 'explication',
          content:
            'Un `<ul>` ne contient **que** des `<li>` : le texte se met dans les `<li>`, jamais directement dans le `<ul>`. Un `<li>`, lui, peut contenir du texte, un `<strong>`, un lien…',
        },
      ],
      quiz: [
        {
          question: 'Quelle balise crée une liste à puces ?',
          explanation:
            'Le nom de la balise vient des mots anglais qui veulent dire « liste non ordonnée ».',
          options: [
            { label: '<ul>', correct: true },
            { label: '<ol>' },
            { label: '<li>' },
            { label: '<list>' },
          ],
        },
        {
          question: 'Quelle balise pour chaque élément de la liste ?',
          explanation:
            'Le nom de la balise vient des mots anglais qui veulent dire « élément de liste ».',
          options: [
            { label: '<li>', correct: true },
            { label: '<ul>' },
            { label: '<item>' },
            { label: '<p>' },
          ],
        },
        {
          question: 'Quel code est correct ?',
          explanation:
            'Une liste est une boîte : chaque élément a sa propre balise, rangée à l’intérieur.',
          options: [
            { label: '<ul><li>Fufu</li><li>Pondu</li></ul>', correct: true },
            { label: '<ul>Fufu Pondu</ul>' },
            { label: '<li><ul>Fufu</ul><ul>Pondu</ul></li>' },
          ],
        },
        {
          question: 'Pour laquelle de ces listes l’ordre n’a-t-il pas d’importance ?',
          explanation:
            'Demande-toi si changer l’ordre des éléments changerait le sens de la liste.',
          options: [
            { label: 'Les articles vendus dans une boutique', correct: true },
            { label: 'Les étapes d’une recette' },
            { label: 'Le classement d’une course' },
          ],
        },
        {
          question: 'Faut-il écrire un tiret ou un <br> pour chaque élément de la liste ?',
          explanation: 'Relis ce que le navigateur fait tout seul pour chaque élément de liste.',
          options: [
            { label: 'Non, le navigateur ajoute la puce et passe à la ligne', correct: true },
            { label: 'Oui, un tiret avant chaque élément' },
            { label: 'Oui, un <br> après chaque élément' },
          ],
        },
      ],
    },

    // 10
    {
      slug: 'listes-numerotees',
      kind: 'lecon',
      title: 'Les listes numérotées',
      steps: [
        {
          type: 'explication',
          content:
            'Quand l’**ordre compte**, comme les étapes d’une recette ou un classement, utilise une **liste numérotée** : `<ol>`, de *ordered list* (liste ordonnée).',
        },
        {
          type: 'exemple',
          content: 'Les éléments s’écrivent avec les mêmes `<li>` :',
          code: `<h2>Recette du pondu</h2>
<ol>
  <li>Piler les feuilles de manioc.</li>
  <li>Les faire cuire dans l’eau.</li>
  <li>Ajouter le poisson et l’huile de palme.</li>
</ol>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Le navigateur **numérote tout seul** : 1, 2, 3… Si tu ajoutes une étape au milieu, les numéros se mettent à jour. Ne tape donc pas les numéros toi-même.',
        },
        {
          type: 'explication',
          content:
            '`<ul>` ou `<ol>` ? Pose-toi la question : « si je change l’ordre, est-ce que le sens change ? » Si oui, c’est `<ol>`. Sinon, c’est `<ul>`.',
        },
      ],
      quiz: [
        {
          question: 'Quelle balise crée une liste numérotée ?',
          explanation:
            'Le nom de la balise vient des mots anglais qui veulent dire « liste ordonnée ».',
          options: [
            { label: '<ol>', correct: true },
            { label: '<ul>' },
            { label: '<nl>' },
            { label: '<li>' },
          ],
        },
        {
          question: 'Avec quelle balise écrit-on les éléments d’une liste numérotée ?',
          explanation: 'Les deux sortes de listes partagent la même balise pour leurs éléments.',
          options: [
            { label: '<li>', correct: true },
            { label: '<oli>' },
            { label: '<ol>' },
            { label: '<p>' },
          ],
        },
        {
          question: 'Quelle liste pour le classement d’une course entre élèves ?',
          explanation: 'Demande-toi si changer l’ordre changerait le sens de la liste.',
          options: [
            { label: 'Une liste <ol>', correct: true },
            { label: 'Une liste <ul>' },
            { label: 'Un paragraphe par élève' },
          ],
        },
        {
          question: 'Faut-il écrire 1., 2., 3. au début des <li> ?',
          explanation: 'Relis ce qui se passe quand on ajoute une étape au milieu de la recette.',
          options: [
            { label: 'Non, le navigateur numérote tout seul', correct: true },
            { label: 'Oui, sinon il n’y a pas de numéros' },
            { label: 'Oui, mais seulement pour le premier' },
          ],
        },
        {
          question:
            'Grâce note les plats qu’elle aime : fufu, liboke, chikwangue. Quelle liste choisir ?',
          explanation: 'Ici, demande-toi si l’ordre des plats a un sens.',
          options: [
            { label: 'Une liste <ul>', correct: true },
            { label: 'Une liste <ol>' },
            { label: 'Un titre <h3>' },
          ],
        },
      ],
    },

    // 11
    {
      slug: 'les-liens',
      kind: 'lecon',
      title: 'Les liens',
      steps: [
        {
          type: 'explication',
          content:
            'Les **liens** permettent de passer d’une page à une autre : c’est ce qui forme la « toile » du web. Un lien s’écrit avec `<a>`, de *anchor* (ancre).',
        },
        {
          type: 'exemple',
          content: 'Le texte entre `<a>` et `</a>` est ce que le visiteur voit et touche :',
          code: '<a href="https://www.wikipedia.org">Lire Wikipédia</a>',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`href` indique **où** mène le lien. Il s’écrit dans la balise ouvrante, sous la forme `href="adresse"`. Sans `href`, le lien ne mène nulle part.',
        },
        {
          type: 'explication',
          content:
            'Une adresse complète, qui commence par `https://`, mène vers **un autre site**. On l’appelle une adresse **absolue**.',
        },
        {
          type: 'explication',
          content:
            'Choisis un texte de lien **clair** : « Voir nos prix » plutôt que « cliquez ici ». Le visiteur doit comprendre où il va avant de toucher le lien.',
        },
      ],
      quiz: [
        {
          question: 'Quelle balise crée un lien ?',
          explanation:
            'Attention aux pièges : un des noms proposés sert à autre chose dans le <head>, et un autre est un attribut.',
          options: [
            { label: '<a>', correct: true },
            { label: '<link>' },
            { label: '<href>' },
            { label: '<l>' },
          ],
        },
        {
          question: 'Où indique-t-on l’adresse de destination d’un lien ?',
          explanation:
            'Le texte entre les balises est ce que le visiteur voit ; la destination s’écrit ailleurs, dans la balise ouvrante.',
          options: [
            { label: 'Dans href', correct: true },
            { label: 'Entre <a> et </a>' },
            { label: 'Dans <title>' },
          ],
        },
        {
          question: 'Quel lien est correct ?',
          explanation:
            'La destination s’écrit sous la forme nom="valeur" dans la balise ouvrante, et le texte visible entre les deux balises.',
          options: [
            { label: '<a href="https://www.google.com">Chercher sur Google</a>', correct: true },
            { label: '<a>https://www.google.com</a>' },
            { label: '<a "https://www.google.com">Chercher sur Google</a>' },
          ],
        },
        {
          question: 'Quel texte de lien est le plus clair ?',
          explanation: 'Le visiteur doit savoir où il va rien qu’en lisant le texte du lien.',
          options: [
            { label: 'Voir les prix des pagnes', correct: true },
            { label: 'Cliquez ici' },
            { label: 'Lien' },
            { label: 'Ici' },
          ],
        },
        {
          question: 'Où mène une adresse qui commence par https:// ?',
          explanation: 'Relis l’étape sur les adresses absolues.',
          options: [
            { label: 'Vers un site, avec son adresse complète', correct: true },
            { label: 'Toujours vers la même page' },
            { label: 'Vers un fichier de ton téléphone' },
          ],
        },
      ],
    },

    // 12
    {
      slug: 'liens-entre-pages',
      kind: 'lecon',
      title: 'Liens vers mes autres pages',
      steps: [
        {
          type: 'explication',
          content:
            'Un site a souvent plusieurs pages : `index.html` (l’accueil), `contact.html`, `prix.html`… Pour aller d’une page à l’autre **du même site**, pas besoin d’adresse complète.',
        },
        {
          type: 'exemple',
          content:
            'Si `contact.html` est dans le même dossier que la page, son nom de fichier suffit :',
          code: '<a href="contact.html">Nous contacter</a>',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Cette adresse s’appelle un **chemin relatif** : elle part de l’endroit où se trouve la page actuelle. Si le fichier est dans un dossier, on écrit le nom du dossier, une barre oblique, puis le fichier : `pages/contact.html`.',
        },
        {
          type: 'exemple',
          content: '`target="_blank"` ouvre le lien dans un **nouvel onglet** :',
          code: `<a href="https://www.youtube.com" target="_blank">
  Voir notre vidéo sur YouTube
</a>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Utilise `target="_blank"` surtout pour les liens vers **d’autres sites** : ton visiteur garde ta page ouverte. Pour tes propres pages, reste dans le même onglet.',
        },
      ],
      quiz: [
        {
          question:
            'Les pages index.html et contact.html sont dans le même dossier. Quel href pour aller vers la page contact ?',
          explanation:
            'Un chemin relatif part de l’endroit où se trouve la page actuelle. N’oublie pas l’extension du fichier.',
          options: [
            { label: 'contact.html', correct: true },
            { label: 'https://contact.html' },
            { label: '<contact.html>' },
            { label: 'contact' },
          ],
        },
        {
          question: 'Comment s’appelle une adresse comme pages/prix.html ?',
          explanation:
            'Une adresse absolue commence par https:// ; celle-ci part de la page actuelle.',
          options: [
            { label: 'Un chemin relatif', correct: true },
            { label: 'Une adresse absolue' },
            { label: 'Une balise' },
          ],
        },
        {
          question: 'Que fait target="_blank" ?',
          explanation:
            'Pense à ce qui arrive à ta page quand le visiteur touche un lien vers YouTube.',
          options: [
            { label: 'Il ouvre le lien dans un nouvel onglet', correct: true },
            { label: 'Il rend le lien invisible' },
            { label: 'Il ouvre une page blanche' },
          ],
        },
        {
          question:
            'Le fichier prix.html est dans le dossier pages, à côté de index.html. Quel href écrire dans index.html ?',
          explanation:
            'Un dossier et un fichier se séparent par une barre oblique, comme dans l’adresse d’un site.',
          options: [
            { label: 'pages/prix.html', correct: true },
            { label: 'prix.html' },
            { label: 'pages.prix.html' },
          ],
        },
        {
          question: 'Pour quel lien target="_blank" est-il le plus utile ?',
          explanation: 'L’idée est que le visiteur ne perde pas ta page quand il part ailleurs.',
          options: [
            { label: 'Un lien vers un autre site', correct: true },
            { label: 'Un lien vers ta page d’accueil' },
            { label: 'Un lien vers ta page contact' },
          ],
        },
      ],
    },

    // 13
    {
      slug: 'les-attributs',
      kind: 'lecon',
      title: 'Les attributs',
      steps: [
        {
          type: 'explication',
          content:
            'Tu as déjà rencontré `charset`, `href` et `target` : ce sont des **attributs**. Un attribut ajoute une information à une balise.',
        },
        {
          type: 'exemple',
          content: 'Un attribut s’écrit `nom="valeur"`, dans la balise **ouvrante** :',
          code: '<a href="prix.html" target="_blank">Nos prix</a>',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Les règles : un **espace** entre le nom de la balise et chaque attribut, un signe **égal**, et la valeur **entre guillemets** `"…"`. Une balise peut avoir plusieurs attributs, séparés par des espaces, dans n’importe quel ordre.',
        },
        {
          type: 'explication',
          content:
            'Les attributs vont **toujours** dans la balise ouvrante, jamais dans la fermante : `</a href="prix.html">` est faux.',
        },
        {
          type: 'explication',
          content:
            'Oublier un guillemet est l’erreur la plus fréquente : avec `href="prix.html` (sans le second guillemet), le reste de la ligne est mal compris. Vérifie que les guillemets vont toujours par deux.',
        },
      ],
      quiz: [
        {
          question: 'Dans <a href="contact.html">, quel est le nom de l’attribut ?',
          explanation:
            'Un attribut s’écrit nom="valeur" : repère ce qui se trouve avant le signe égal.',
          options: [{ label: 'href', correct: true }, { label: 'contact.html' }, { label: 'a' }],
        },
        {
          question: 'Où s’écrivent les attributs ?',
          explanation:
            'Relis l’exemple avec deux attributs : regarde dans quelle balise ils se trouvent.',
          options: [
            { label: 'Dans la balise ouvrante', correct: true },
            { label: 'Dans la balise fermante' },
            { label: 'Entre les deux balises, avec le texte' },
          ],
        },
        {
          question: 'Quelle écriture est correcte ?',
          explanation:
            'Vérifie le signe entre le nom et la valeur, puis les guillemets autour de la valeur.',
          options: [
            { label: '<a href="prix.html">Prix</a>', correct: true },
            { label: '<a href=prix.html">Prix</a>' },
            { label: '<a href:"prix.html">Prix</a>' },
            { label: '<a href "prix.html">Prix</a>' },
          ],
        },
        {
          question: 'Une balise peut-elle avoir plusieurs attributs ?',
          explanation:
            'Regarde le lien qui s’ouvre dans un nouvel onglet : combien d’informations porte-t-il ?',
          options: [
            { label: 'Oui, séparés par des espaces', correct: true },
            { label: 'Non, un seul' },
            { label: 'Oui, séparés par des virgules' },
          ],
        },
        {
          question: 'Que manque-t-il dans <a href="index.html>Accueil</a> ?',
          explanation: 'Regarde la valeur de l’attribut, caractère par caractère.',
          options: [
            { label: 'Un guillemet', correct: true },
            { label: 'Un signe égal' },
            { label: 'La barre oblique de fermeture' },
          ],
        },
      ],
    },

    // 14
    {
      slug: 'les-images',
      kind: 'lecon',
      title: 'Les images',
      steps: [
        {
          type: 'explication',
          content:
            'Une image s’ajoute avec `<img>`, de *image*. C’est une balise orpheline : pas de `</img>`.',
        },
        {
          type: 'exemple',
          content: 'Deux attributs sont indispensables :',
          code: '<img src="pagne-wax.jpg" alt="Pagne wax jaune et bleu">',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`src`, de *source*, indique le fichier de l’image. Comme pour `href`, ce peut être un chemin relatif (`pagne-wax.jpg`) ou une adresse complète.',
        },
        {
          type: 'explication',
          content:
            '`alt`, de *alternative*, décrit l’image en quelques mots. Ce texte s’affiche quand l’image ne charge pas : connexion lente, forfait épuisé, fichier introuvable. Et un lecteur d’écran le lit aux personnes aveugles.',
        },
        {
          type: 'explication',
          content:
            'Écris un `alt` qui dit ce que montre l’image : « Pagne wax jaune et bleu », pas « image » ni « photo1 ». Si l’image est seulement décorative, laisse-le vide : `alt=""`.',
        },
        {
          type: 'explication',
          content:
            'Les images pèsent lourd et coûtent des données mobiles à tes visiteurs. Utilise-en peu, et choisis des fichiers légers.',
        },
      ],
      quiz: [
        {
          question: 'Quelle balise affiche une image ?',
          explanation:
            'Le nom de la balise est une abréviation d’un mot anglais. Attention : un des choix est un attribut.',
          options: [
            { label: '<img>', correct: true },
            { label: '<image>' },
            { label: '<pic>' },
            { label: '<src>' },
          ],
        },
        {
          question: 'Quel attribut indique le fichier de l’image ?',
          explanation:
            'Pour un lien, l’adresse est dans href ; pour une image, l’attribut porte un autre nom, abrégé de l’anglais.',
          options: [
            { label: 'src', correct: true },
            { label: 'alt' },
            { label: 'href' },
            { label: 'file' },
          ],
        },
        {
          question: 'À quoi sert l’attribut alt ?',
          explanation:
            'Pense à un visiteur dont la connexion est lente, ou qui ne voit pas l’écran.',
          options: [
            {
              label: 'À décrire l’image, si elle ne charge pas ou pour un lecteur d’écran',
              correct: true,
            },
            { label: 'À donner la taille de l’image' },
            { label: 'À ouvrir l’image dans un nouvel onglet' },
          ],
        },
        {
          question: 'Quel texte alt est le meilleur pour la photo d’un pagne ?',
          explanation: 'Le texte alternatif doit dire ce que montre l’image.',
          options: [
            { label: 'Pagne wax rouge à motifs de fleurs', correct: true },
            { label: 'image' },
            { label: 'photo1.jpg' },
            { label: 'Cliquez ici' },
          ],
        },
        {
          question: 'Quelle image est bien écrite ?',
          explanation: 'Une image n’entoure aucun texte : tout passe par ses attributs.',
          options: [
            { label: '<img src="logo.png" alt="Logo de la boutique">', correct: true },
            { label: '<img src="logo.png" alt="Logo de la boutique"></img>' },
            { label: '<img>logo.png</img>' },
          ],
        },
      ],
    },

    // 15
    {
      slug: 'caracteres-speciaux',
      kind: 'lecon',
      title: 'Les caractères spéciaux',
      steps: [
        {
          type: 'explication',
          content:
            'Certains caractères ont un sens spécial en HTML. Par exemple, `<` annonce une balise. Si tu écris « 3 < 5 » dans un paragraphe, le navigateur peut croire qu’une balise commence.',
        },
        {
          type: 'explication',
          content:
            'Pour afficher ces caractères, on utilise des **entités** : un petit code qui commence par `&` et finit par `;`. Les plus utiles : `&lt;` pour `<` (*less than*, plus petit), `&gt;` pour `>` (*greater than*, plus grand) et `&amp;` pour `&`.',
        },
        {
          type: 'exemple',
          content:
            'Le navigateur affiche « Pour un paragraphe, écris <p>. » puis « Pagnes & Tissus » :',
          code: `<p>Pour un paragraphe, écris &lt;p&gt;.</p>
<p>Pagnes &amp; Tissus</p>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`&nbsp;` est une **espace insécable** : le navigateur ne coupe jamais la ligne à cet endroit. C’est pratique entre un nombre et son unité : `25&nbsp;000&nbsp;FC` reste sur une seule ligne.',
        },
        {
          type: 'explication',
          content:
            'Grâce à `<meta charset="utf-8">`, tu écris les accents (é, è, à, ç) directement : pas besoin d’entité pour eux.',
        },
      ],
      quiz: [
        {
          question: 'Quelle entité affiche le signe < ?',
          explanation:
            'Le nom de l’entité vient de l’anglais : « plus petit que » ou « plus grand que ».',
          options: [{ label: '&lt;', correct: true }, { label: '&gt;' }, { label: '&amp;' }],
        },
        {
          question: 'Comment écrire le caractère & dans un texte HTML ?',
          explanation:
            'Le caractère & sert à commencer toutes les entités : c’est pour cela qu’il a besoin de la sienne.',
          options: [{ label: '&amp;', correct: true }, { label: '&&' }, { label: '&et;' }],
        },
        {
          question: 'À quoi sert &nbsp; ?',
          explanation:
            'Pense au prix 25 000 FC : on ne veut pas voir « FC » tout seul au début de la ligne suivante.',
          options: [
            { label: 'À empêcher un retour à la ligne entre deux mots', correct: true },
            { label: 'À créer un nouveau paragraphe' },
            { label: 'À afficher un point d’exclamation' },
          ],
        },
        {
          question: 'Par quels caractères commence et finit une entité ?',
          explanation:
            'Regarde bien les entités de la leçon : elles ont toutes le même premier et le même dernier caractère.',
          options: [
            { label: 'Par & et par ;', correct: true },
            { label: 'Par < et par >' },
            { label: 'Par " et par "' },
          ],
        },
        {
          question: 'Avec <meta charset="utf-8">, comment écrire « Kevin a gagné » ?',
          explanation: 'Relis à quoi sert la ligne meta charset, vue au début du cours.',
          options: [
            { label: 'Directement, avec le é', correct: true },
            { label: 'Avec une entité pour le é' },
            { label: 'C’est impossible en HTML' },
          ],
        },
      ],
    },

    // 16
    {
      slug: 'separer-et-citer',
      kind: 'lecon',
      title: 'Séparer et citer',
      steps: [
        {
          type: 'explication',
          content:
            '`<hr>` trace une **ligne horizontale**, de *horizontal rule*. Elle marque un changement de sujet dans la page. C’est une balise orpheline : pas de `</hr>`.',
        },
        {
          type: 'exemple',
          content: 'Une ligne sépare la livraison des horaires :',
          code: `<p>Nous livrons à Gombe et à Limete.</p>
<hr>
<p>Ouvert du lundi au samedi, de 8 h à 18 h.</p>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            '`<blockquote>` sert à afficher une **citation**, c’est-à-dire les mots de quelqu’un d’autre : un client, un proverbe, un discours. Le navigateur la décale vers la droite.',
        },
        {
          type: 'exemple',
          content: 'L’avis d’une cliente :',
          code: `<blockquote>
  <p>Très beaux pagnes, et livrés à l’heure !</p>
</blockquote>
<p>Christelle, cliente à Limete</p>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Comme pour les titres, choisis ces balises pour leur **sens**, pas pour leur apparence : `<blockquote>` pour une vraie citation, `<hr>` pour un vrai changement de sujet.',
        },
      ],
      quiz: [
        {
          question: 'Que fait <hr> ?',
          explanation: 'Son nom vient de l’anglais horizontal rule.',
          options: [
            { label: 'Une ligne horizontale qui sépare deux sujets', correct: true },
            { label: 'Un retour à la ligne dans un paragraphe' },
            { label: 'Une citation' },
          ],
        },
        {
          question: 'Quelle balise pour afficher l’avis d’un client sur ta boutique ?',
          explanation: 'L’avis d’un client, ce sont les mots de quelqu’un d’autre que toi.',
          options: [
            { label: '<blockquote>', correct: true },
            { label: '<hr>' },
            { label: '<h1>' },
            { label: '<br>' },
          ],
        },
        {
          question: 'Quelle écriture de <hr> est correcte ?',
          explanation: 'Comme <br> et <img>, cette balise n’entoure aucun texte.',
          options: [{ label: '<hr>', correct: true }, { label: '<hr></hr>' }, { label: '</hr>' }],
        },
        {
          question: 'Comment le navigateur affiche-t-il <blockquote>, sans CSS ?',
          explanation: 'Relis l’étape sur les citations.',
          options: [
            { label: 'Décalé vers la droite', correct: true },
            { label: 'En rouge' },
            { label: 'En gros, comme un titre' },
          ],
        },
        {
          question:
            'Patient veut seulement décaler un paragraphe vers la droite, sans citation. Doit-il utiliser <blockquote> ?',
          explanation: 'HTML décrit le sens du contenu ; l’apparence est le travail de CSS.',
          options: [
            { label: 'Non, la balise doit correspondre au sens du texte', correct: true },
            { label: 'Oui, c’est son rôle' },
            { label: 'Oui, si le paragraphe est court' },
          ],
        },
      ],
    },

    // 17
    {
      slug: 'code-lisible',
      kind: 'lecon',
      title: 'Un code lisible',
      steps: [
        {
          type: 'explication',
          content:
            'Le navigateur ne regarde pas la mise en page de ton code. Mais toi, et ceux qui te relisent, en avez besoin pour comprendre et trouver vite les erreurs.',
        },
        {
          type: 'explication',
          content:
            'L’**indentation** consiste à décaler vers la droite, de 2 espaces, ce qui est **à l’intérieur** d’un élément. On voit d’un coup d’œil qui contient quoi.',
        },
        {
          type: 'exemple',
          content: 'Les `<li>` sont dans le `<ul>` : ils sont décalés de 2 espaces.',
          code: `<ul>
  <li>Fufu</li>
  <li>Liboke de poisson</li>
</ul>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content:
            'Le même code sur une seule ligne : il marche, mais il est plus difficile à lire et à corriger.',
          code: '<ul><li>Fufu</li><li>Liboke de poisson</li></ul>',
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Autres bonnes habitudes : un titre, un paragraphe ou un élément de liste par ligne ; des balises en minuscules ; des noms de fichiers sans espace ni accent (`mes-prix.html`, pas `Mes Prix.html`) ; un commentaire pour annoncer chaque grande partie.',
        },
      ],
      quiz: [
        {
          question: 'Le navigateur affiche-t-il différemment un code bien indenté ?',
          explanation:
            'Souviens-toi de ce que fait le navigateur avec les espaces et les retours à la ligne de ton code.',
          options: [
            { label: 'Non, l’indentation sert à ceux qui lisent le code', correct: true },
            { label: 'Oui, il décale aussi le texte' },
            { label: 'Oui, la page charge plus vite' },
          ],
        },
        {
          question: 'Que décale-t-on avec l’indentation ?',
          explanation:
            'Regarde la liste de l’exemple : quelles lignes sont décalées, et pourquoi ?',
          options: [
            { label: 'Ce qui est à l’intérieur d’un autre élément', correct: true },
            { label: 'Seulement les titres' },
            { label: 'Le texte important' },
          ],
        },
        {
          question: 'Quel nom de fichier est le meilleur ?',
          explanation: 'Les espaces et les accents posent souvent problème dans les adresses.',
          options: [
            { label: 'mes-prix.html', correct: true },
            { label: 'Mes Prix.html' },
            { label: 'mes prix (1).html' },
            { label: 'prix-été.html' },
          ],
        },
        {
          question: 'De combien d’espaces décale-t-on souvent un niveau d’indentation ?',
          explanation: 'Relis l’étape sur l’indentation.',
          options: [{ label: '2', correct: true }, { label: '0' }, { label: '10' }],
        },
        {
          question: 'À quoi sert surtout un code lisible ?',
          explanation:
            'La mise en page du code ne change rien pour le visiteur : pense à la personne qui écrit et relit le code.',
          options: [
            { label: 'À trouver et corriger les erreurs plus vite', correct: true },
            { label: 'À rendre la page plus belle pour le visiteur' },
            { label: 'À faire charger les images plus vite' },
          ],
        },
      ],
    },

    // 18
    {
      slug: 'recapitulatif',
      kind: 'lecon',
      title: 'Récapitulatif : une page complète',
      steps: [
        {
          type: 'explication',
          content:
            'Tu connais maintenant les bases de HTML. Voyons-les ensemble dans une petite page : celle du restaurant « Chez Maman Awa ».',
        },
        {
          type: 'exemple',
          content: 'Le squelette, avec l’encodage et le titre de l’onglet :',
          code: `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>Chez Maman Awa</title>
  </head>
  <body>
  </body>
</html>`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content:
            'Dans le `<body>` : un titre principal, un paragraphe avec un mot important et une image avec son texte alternatif.',
          code: `<h1>Chez Maman Awa</h1>
<p>Le meilleur <strong>liboke</strong> de Lingwala !</p>
<img src="liboke.jpg" alt="Liboke de poisson dans sa feuille">`,
          codeLanguage: 'html',
        },
        {
          type: 'exemple',
          content: 'Puis un sous-titre, une liste et un lien vers une autre page du site :',
          code: `<h2>Le menu du jour</h2>
<ul>
  <li>Liboke de poisson : 8&nbsp;000&nbsp;FC</li>
  <li>Pondu et fufu : 5&nbsp;000&nbsp;FC</li>
</ul>
<a href="reservation.html">Réserver une table</a>`,
          codeLanguage: 'html',
        },
        {
          type: 'explication',
          content:
            'Après ce QCM, l’exercice de fin de niveau te demandera de construire une page semblable. Prends ton temps, et relis les leçons si tu hésites.',
        },
      ],
      quiz: [
        {
          question: 'Dans quelle partie de la page met-on <title> et <meta charset="utf-8"> ?',
          explanation: 'Ces deux lignes sont des informations sur la page, pas du contenu affiché.',
          options: [
            { label: 'Dans <head>', correct: true },
            { label: 'Dans <body>' },
            { label: 'Avant <!DOCTYPE html>' },
          ],
        },
        {
          question: 'Quelle liste pour les étapes d’une recette ?',
          explanation: 'Demande-toi si l’ordre des étapes a un sens.',
          options: [
            { label: 'Une liste <ol>', correct: true },
            { label: 'Une liste <ul>' },
            { label: 'Un <blockquote>' },
          ],
        },
        {
          question: 'Quel code crée un lien vers la page menu.html ?',
          explanation:
            'Pour un lien, la destination a son propre attribut, différent de celui d’une image.',
          options: [
            { label: '<a href="menu.html">Voir le menu</a>', correct: true },
            { label: '<a src="menu.html">Voir le menu</a>' },
            { label: '<link href="menu.html">Voir le menu</link>' },
            { label: '<a>menu.html</a>' },
          ],
        },
        {
          question: 'Quel attribut d’une image s’affiche quand elle ne charge pas ?',
          explanation: 'Pense à une connexion lente : quel texte remplace alors l’image ?',
          options: [{ label: 'alt', correct: true }, { label: 'src' }, { label: 'href' }],
        },
        {
          question: 'Quelle balise indique qu’un mot est important ?',
          explanation: 'L’une de ces balises signale l’importance, une autre l’insistance.',
          options: [
            { label: '<strong>', correct: true },
            { label: '<em>' },
            { label: '<hr>' },
            { label: '<br>' },
          ],
        },
        {
          question: 'Combien de titres <h1> conseille-t-on par page ?',
          explanation: 'Le titre principal est comme le nom d’un journal sur sa première page.',
          options: [
            { label: 'Un seul', correct: true },
            { label: 'Deux' },
            { label: 'Un par partie de la page' },
          ],
        },
      ],
    },
  ],

  exercise: {
    title: 'La page de ma boutique',
    instructions: `Complète la page de la boutique « Pagnes Mama Grâce ». Écris son nom dans le titre de l’onglet et dans le titre principal, puis ajoute :
- un paragraphe de présentation, avec un mot important mis en valeur ;
- un sous-titre « Nos pagnes » et une liste à puces d’au moins 3 pagnes ;
- une image du fichier pagne.jpg, avec un texte alternatif ;
- un lien « Nous contacter » vers la page contact.html.`,
    language: 'html',
    starterCode: `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title></title>
  </head>
  <body>
    <!-- 1. Le titre principal -->

    <!-- 2. La présentation -->

    <!-- 3. Nos pagnes -->

    <!-- 4. L’image -->

    <!-- 5. Le lien vers la page contact -->

  </body>
</html>
`,
    checks: [
      {
        label: 'Le titre de l’onglet est « Pagnes Mama Grâce »',
        kind: 'html_element_text',
        selector: 'title',
        text: 'Pagnes Mama Grâce',
        hint: 'Revois la leçon « Le titre de l’onglet et les accents ».',
      },
      {
        label: 'Le titre principal contient « Pagnes Mama Grâce »',
        kind: 'html_element_text',
        selector: 'h1',
        text: 'Pagnes Mama Grâce',
        hint: 'Revois la leçon « Les titres » : quel niveau pour le titre principal ?',
      },
      {
        label: 'Un paragraphe présente la boutique',
        kind: 'html_element_exists',
        selector: 'p',
        hint: 'Revois la leçon « Les paragraphes ».',
      },
      {
        label: 'Un mot important est mis en valeur dans le paragraphe',
        kind: 'html_element_exists',
        selector: 'p strong',
        hint: 'Revois la leçon « Mettre le texte en valeur » : la balise doit être dans le paragraphe.',
      },
      {
        label: 'Un sous-titre « Nos pagnes » existe',
        kind: 'html_element_text',
        selector: 'h2',
        text: 'Nos pagnes',
        hint: 'Un sous-titre prend le niveau juste en dessous du titre principal.',
      },
      {
        label: 'Une liste à puces contient au moins 3 pagnes',
        kind: 'html_element_count',
        selector: 'ul > li',
        min: 3,
        hint: 'Revois la leçon « Les listes à puces » : chaque pagne est un élément de la liste.',
      },
      {
        label: 'Une image affiche le fichier pagne.jpg',
        kind: 'html_attribute',
        selector: 'img',
        attribute: 'src',
        value: 'pagne.jpg',
        hint: 'Revois la leçon « Les images » : quel attribut indique le fichier ?',
      },
      {
        label: 'L’image a un texte alternatif',
        kind: 'html_element_exists',
        selector: 'img[alt]:not([alt=""])',
        hint: 'Décris ce que montre l’image, en quelques mots.',
      },
      {
        label: 'Un lien mène à la page contact.html',
        kind: 'html_attribute',
        selector: 'a',
        attribute: 'href',
        value: 'contact.html',
        hint: 'Revois la leçon « Liens vers mes autres pages ».',
      },
      {
        label: 'Le lien vers la page contact affiche « Nous contacter »',
        kind: 'html_element_text',
        selector: 'a[href="contact.html"]',
        text: 'Nous contacter',
        hint: 'Le texte du lien s’écrit entre la balise ouvrante et la balise fermante.',
      },
    ],
    solution: `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>Pagnes Mama Grâce</title>
  </head>
  <body>
    <h1>Pagnes Mama Grâce</h1>
    <p>Des pagnes de <strong>qualité</strong> au marché de la Liberté, à Kinshasa.</p>
    <h2>Nos pagnes</h2>
    <ul>
      <li>Wax hollandais</li>
      <li>Super wax</li>
      <li>Pagne java</li>
    </ul>
    <img src="pagne.jpg" alt="Pagne wax jaune et bleu">
    <a href="contact.html">Nous contacter</a>
  </body>
</html>
`,
  },
})
