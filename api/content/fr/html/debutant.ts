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
            'HTML veut dire *HyperText Markup Language*. L’**hypertexte**, c’est du texte avec des liens qui mènent vers d’autres pages. HTML est un **langage de balisage** : on entoure le texte de repères, les **balises**, pour dire au navigateur ce qu’est chaque morceau. HTML n’est pas un langage de programmation : il ne fait pas de calcul et ne prend pas de décision.',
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
            'Reprends la comparaison de la maison, à la deuxième étape : chaque langage y a son rôle.',
          options: [
            { label: 'À structurer le contenu d’une page web', correct: true },
            { label: 'À choisir les couleurs de la page' },
            { label: 'À faire réagir la page quand on la touche' },
            { label: 'À mettre le site sur Internet' },
          ],
        },
        {
          question: 'Quel langage s’occupe des couleurs et des tailles ?',
          explanation: 'La deuxième étape répartit le travail entre les trois langages du web.',
          options: [{ label: 'HTML' }, { label: 'CSS', correct: true }, { label: 'JavaScript' }],
        },
        {
          question:
            'Le navigateur lit ce code : `<h1>Bienvenue au marché</h1>`. Que voit-on à l’écran ?',
          explanation:
            'Relis la dernière étape : ce que montre le navigateur n’est pas le code source lui-même.',
          options: [
            { label: 'Le texte « Bienvenue au marché », affiché comme un titre', correct: true },
            { label: 'Le code `<h1>Bienvenue au marché</h1>`, tel quel' },
            { label: 'Rien, car il manque une image' },
          ],
        },
        {
          question: 'Complète ce titre pour marquer sa fin : `<h1>Bienvenue___`',
          explanation:
            'Relis l’exemple de la quatrième étape : regarde comment le titre se termine.',
          options: [
            { label: '`</h1>`', correct: true },
            { label: '`<h1>`' },
            { label: '`<h2>`' },
            { label: '`<fin>`' },
          ],
        },
        {
          question: 'Dans `<h1>Bienvenue</h1>`, comment appelle-t-on la partie `<h1>` ?',
          explanation:
            'La quatrième étape explique la différence entre deux mots : relis-la attentivement.',
          options: [
            { label: 'Une balise', correct: true },
            { label: 'Un élément' },
            { label: 'Un code source' },
          ],
        },
        {
          question: 'HTML est-il un langage de programmation ?',
          explanation: 'La troisième étape dit ce que HTML sait faire, et ce qu’il ne fait pas.',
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
            '`<!DOCTYPE html>` est la toute première ligne. Ce n’est pas une balise mais une **déclaration** : elle demande au navigateur d’appliquer les règles actuelles de HTML. Elle ne se ferme pas.',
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
            'Relis la troisième étape : elle parle de la ligne que le navigateur lit avant tout le reste.',
          options: [
            { label: '`<!DOCTYPE html>`', correct: true },
            { label: '`<html>`' },
            { label: '`<head>`' },
            { label: '`<body>`' },
          ],
        },
        {
          question: 'Où écrit-on le texte qui s’affiche dans la page ?',
          explanation: 'La quatrième étape décrit les deux parties de la page et leur rôle.',
          options: [
            { label: 'Dans `<body>`', correct: true },
            { label: 'Dans `<head>`' },
            { label: 'Avant `<!DOCTYPE html>`' },
          ],
        },
        {
          question: 'Ce code contient une erreur : `<html><body><p>Bonjour</p></html>`. Laquelle ?',
          explanation:
            'Compare-le au squelette de la deuxième étape : chaque partie ouverte y est refermée.',
          options: [
            { label: 'La balise `</body>` manque', correct: true },
            { label: 'Le paragraphe est mal fermé' },
            { label: '`</html>` devrait être au début' },
          ],
        },
        {
          question: 'Complète le squelette : `<html><head></head>___<p>Salut</p></body></html>`',
          explanation:
            'Dans le squelette de la deuxième étape, regarde ce qui suit la fin de la première partie.',
          options: [
            { label: '`<body>`', correct: true },
            { label: '`<head>`' },
            { label: '`</body>`' },
            { label: '`<page>`' },
          ],
        },
        {
          question: 'Quel code place correctement un paragraphe visible ?',
          explanation: 'Relis la quatrième étape : une seule partie de la page s’affiche.',
          options: [
            { label: '`<body><p>Salut</p></body>`', correct: true },
            { label: '`<head><p>Salut</p></head>`' },
            { label: '`<p>Salut</p><!DOCTYPE html>`' },
          ],
        },
        {
          question: 'Quel nom de fichier convient pour la page d’accueil d’un site ?',
          explanation:
            'La dernière étape parle de l’extension des fichiers et du nom habituel de l’accueil.',
          options: [
            { label: '`index.html`', correct: true },
            { label: '`index.txt`' },
            { label: '`accueil.doc`' },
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
            '`<title>` donne le texte affiché dans l’**onglet** du navigateur, dans les favoris et dans les résultats des moteurs de recherche. Il ne s’affiche pas dans la page elle-même.',
        },
        {
          type: 'explication',
          content:
            '`<meta charset="utf-8">` dit au navigateur comment lire les lettres. Sans cette ligne, les accents peuvent mal s’afficher : « Ã© » au lieu de « é ». En français, avec é, è, à et ç, elle est indispensable. Écris-la tout au début du `<head>` : le navigateur doit la lire avant le reste.',
        },
        {
          type: 'explication',
          content:
            '`<meta>` n’a pas de balise fermante : c’est une balise **orpheline** (on dit aussi « vide »). Elle n’entoure aucun texte.',
        },
      ],
      quiz: [
        {
          question: 'Où s’affiche le texte de `<title>` ?',
          explanation: 'La troisième étape dit où ce texte apparaît, et où il n’apparaît pas.',
          options: [
            { label: 'Dans l’onglet du navigateur', correct: true },
            { label: 'En gros, au début de la page' },
            { label: 'En bas de la page' },
          ],
        },
        {
          question: 'Complète pour que l’onglet affiche « Pagnes de Grâce » : `<title>___</title>`',
          explanation:
            'Regarde l’exemple de la deuxième étape : qu’y a-t-il entre les balises du titre de l’onglet ?',
          options: [
            { label: '`Pagnes de Grâce`', correct: true },
            { label: '`<h1>Pagnes de Grâce</h1>`' },
            { label: '`title="Pagnes de Grâce"`' },
          ],
        },
        {
          question: 'Quel `<head>` est correct ?',
          explanation:
            'Vérifie deux idées de la leçon : l’ordre de fermeture des balises, et les balises qui n’entourent aucun texte.',
          options: [
            {
              label: '`<head><meta charset="utf-8"><title>Ma boutique</title></head>`',
              correct: true,
            },
            { label: '`<head><meta charset="utf-8"><title>Ma boutique</head></title>`' },
            { label: '`<head><meta charset="utf-8"></meta><title>Ma boutique</title></head>`' },
          ],
        },
        {
          question: 'Ta page affiche « cafÃ© » au lieu de « café ». Que manque-t-il sûrement ?',
          explanation: 'La quatrième étape montre ce qui arrive aux lettres dans ce cas.',
          options: [
            { label: 'La ligne `<meta charset="utf-8">`', correct: true },
            { label: 'La balise `<title>`' },
            { label: 'La ligne `<!DOCTYPE html>`' },
          ],
        },
        {
          question: 'Dans quelle partie de la page écrit-on `<title>` ?',
          explanation: 'La première étape dit quelle partie contient ces informations.',
          options: [
            { label: 'Dans `<head>`', correct: true },
            { label: 'Dans `<body>`' },
            { label: 'Après `</html>`' },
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
          question: 'Complète le paragraphe : `<p>Le pondu est prêt !___`',
          explanation:
            'Relis la première étape : elle montre comment se forme une balise fermante.',
          options: [
            { label: '`</p>`', correct: true },
            { label: '`<p/>`' },
            { label: '`<\\p>`' },
            { label: '`<p>`' },
          ],
        },
        {
          question: 'Comment appelle-t-on l’ensemble `<p>Bonjour</p>` ?',
          explanation: 'Relis l’exemple de la deuxième étape et le nom qu’il donne au tout.',
          options: [
            { label: 'Un élément', correct: true },
            { label: 'Une balise' },
            { label: 'Un navigateur' },
          ],
        },
        {
          question: 'Lequel de ces codes est bien imbriqué ?',
          explanation: 'Applique la règle d’or de la troisième étape, avec les boîtes.',
          options: [
            { label: '`<p>Il fait <strong>chaud</strong></p>`', correct: true },
            { label: '`<p>Il fait <strong>chaud</p></strong>`' },
            { label: '`<strong><p>Il fait chaud</strong></p>`' },
          ],
        },
        {
          question: 'Où est l’erreur dans `<h1>Soldes <strong>samedi</h1></strong>` ?',
          explanation:
            'Applique la règle d’or de la troisième étape : quel élément a été ouvert en dernier ?',
          options: [
            { label: '`</h1>` est écrit avant `</strong>`', correct: true },
            { label: '`<strong>` ne peut pas être dans un titre' },
            { label: 'Il manque `<!DOCTYPE html>`' },
          ],
        },
        {
          question: 'Comment écrit-on habituellement les balises ?',
          explanation: 'La dernière étape parle d’une règle que tout le monde suit.',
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
          explanation: 'La première étape présente toute la série des titres.',
          options: [{ label: '6', correct: true }, { label: '3' }, { label: '4' }, { label: '10' }],
        },
        {
          question: 'Quel code donne le titre principal de la page ?',
          explanation:
            'La première étape dit quel titre est le plus important. Ne confonds pas avec la leçon sur l’onglet.',
          options: [
            { label: '`<h1>Journal de l’école</h1>`', correct: true },
            { label: '`<h6>Journal de l’école</h6>`' },
            { label: '`<title>Journal de l’école</title>`' },
            { label: '`<head>Journal de l’école</head>`' },
          ],
        },
        {
          question: 'Combien de `<h1>` conseille-t-on par page ?',
          explanation: 'La troisième étape compare le titre principal au nom d’un journal.',
          options: [
            { label: 'Un seul', correct: true },
            { label: 'Un par paragraphe' },
            { label: 'Autant qu’on veut' },
          ],
        },
        {
          question:
            'Après `<h2>Sport</h2>`, quel code pour l’article « Victoire des 6e », dans cette rubrique ?',
          explanation:
            'Relis la quatrième étape : elle interdit une chose quand on descend d’un niveau.',
          options: [
            { label: '`<h3>Victoire des 6e</h3>`', correct: true },
            { label: '`<h1>Victoire des 6e</h1>`' },
            { label: '`<h5>Victoire des 6e</h5>`' },
          ],
        },
        {
          question: 'Qu’est-ce qui ne va pas dans `<h1>Ma boutique</h1><h4>Nos pagnes</h4>` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'Un niveau de titre est sauté', correct: true },
            { label: 'Il y a trop de `<h1>`' },
            { label: '`<h4>` n’existe pas' },
          ],
        },
        {
          question:
            'Kevin veut un petit texte discret. Il choisit `<h6>` pour sa petite taille. Est-ce une bonne idée ?',
          explanation: 'La dernière étape explique comment choisir le niveau d’un titre.',
          options: [
            { label: 'Non, ce n’est pas ainsi qu’on choisit un titre', correct: true },
            { label: 'Oui, `<h6>` sert à écrire en petit' },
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
          question: 'Quel code affiche deux paragraphes ?',
          explanation: 'Relis l’exemple de la deuxième étape.',
          options: [
            { label: '`<p>Bonjour.</p><p>Au revoir.</p>`', correct: true },
            { label: '`<p>Bonjour. Au revoir.</p>`' },
            { label: '`<br>Bonjour.</br>Au revoir.`' },
          ],
        },
        {
          question:
            'Dans un même `<p>`, tu écris deux phrases sur deux lignes de ton code. Que montre le navigateur ?',
          explanation:
            'La troisième étape explique ce que le navigateur fait des retours à la ligne de ton code.',
          options: [
            { label: 'Les deux phrases à la suite, sur la même ligne', correct: true },
            { label: 'Les deux phrases sur deux lignes' },
            { label: 'Un message d’erreur' },
          ],
        },
        {
          question:
            'Complète pour afficher l’avenue sur une nouvelle ligne : `<p>Boutique de Grâce___Avenue du Commerce</p>`',
          explanation:
            'La quatrième étape montre comment aller à la ligne à l’intérieur d’un paragraphe.',
          options: [
            { label: '`<br>`', correct: true },
            { label: '`</br>`' },
            { label: '`<ligne>`' },
          ],
        },
        {
          question: 'Où est l’erreur dans `<p>Ouvert le samedi<br></br>de 8 h à 18 h</p>` ?',
          explanation:
            'La quatrième étape compare `<br>` à une autre balise, vue dans la leçon sur les accents.',
          options: [
            { label: '`</br>` ne doit pas être écrit', correct: true },
            { label: 'Il manque un second `<p>`' },
            { label: '`<br>` doit être avant `<p>`' },
          ],
        },
        {
          question:
            'Pour séparer la présentation de la boutique et ses horaires, que vaut-il mieux faire ?',
          explanation: 'La dernière étape dit quand utiliser `<br>`, et quand ne pas l’utiliser.',
          options: [
            { label: 'Écrire deux paragraphes', correct: true },
            { label: 'Mettre plusieurs `<br>` à la suite' },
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
            'Ces balises donnent du **sens**, pas seulement un style : elles disent que le mot est important ou accentué, pour le navigateur, les moteurs de recherche et les outils de lecture, comme les **lecteurs d’écran** (des logiciels qui lisent la page à voix haute pour les personnes aveugles). Si tu veux du gras juste pour la décoration, ce sera le travail de CSS.',
        },
      ],
      quiz: [
        {
          question: 'Quelle balise indique qu’un texte est important ?',
          explanation:
            'Compare la première et la troisième étape : importance et insistance sont deux idées différentes.',
          options: [
            { label: '`<strong>`', correct: true },
            { label: '`<em>`' },
            { label: '`<br>`' },
            { label: '`<h6>`' },
          ],
        },
        {
          question: 'Quel code insiste sur le mot « pas », comme quand on change de ton ?',
          explanation: 'Relis la troisième étape et l’exemple du match.',
          options: [
            { label: '`<p>Le match n’est <em>pas</em> à 17 h.</p>`', correct: true },
            { label: '`<p>Le match n’est <h1>pas</h1> à 17 h.</p>`' },
            { label: '`<p>Le match n’est <br>pas</br> à 17 h.</p>`' },
          ],
        },
        {
          question:
            'Complète pour que « -20 % » soit important : `<p>Soldes : ___-20 %</strong></p>`',
          explanation:
            'Relis la première étape : elle présente la balise qui signale un texte important.',
          options: [
            { label: '`<strong>`', correct: true },
            { label: '`<em>`' },
            { label: '`</strong>`' },
          ],
        },
        {
          question: 'Comment le navigateur affiche-t-il `<em>`, sans CSS ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'En italique', correct: true },
            { label: 'En gras' },
            { label: 'Souligné' },
            { label: 'En rouge' },
          ],
        },
        {
          question: 'Pourquoi utiliser `<strong>` plutôt que de chercher seulement du gras ?',
          explanation: 'La dernière étape explique ce que ces balises ajoutent au simple style.',
          options: [
            { label: 'Parce qu’il dit que le mot est important', correct: true },
            { label: 'Parce qu’il rend la page plus rapide' },
            { label: 'Parce qu’il est obligatoire dans chaque paragraphe' },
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
          question: 'Complète ce commentaire : `___ Liste des prix -->`',
          explanation: 'Relis l’exemple de la deuxième étape.',
          options: [
            { label: '`<!--`', correct: true },
            { label: '`//`' },
            { label: '`/*`' },
            { label: '`<comment>`' },
          ],
        },
        {
          question: 'Ce commentaire casse la page : `<!-- Début des prix ->`. Pourquoi ?',
          explanation: 'Compare la fin de ce commentaire avec l’exemple de la deuxième étape.',
          options: [
            { label: 'Il ne se termine pas correctement', correct: true },
            { label: 'Il est trop court' },
            { label: 'Il doit être dans `<head>`' },
          ],
        },
        {
          question: 'Un commentaire s’affiche-t-il dans la page ?',
          explanation: 'La première étape dit ce que le navigateur fait des commentaires.',
          options: [
            { label: 'Non, le navigateur l’ignore', correct: true },
            { label: 'Oui, en petit' },
            { label: 'Oui, en gris' },
          ],
        },
        {
          question:
            'Christelle veut cacher le mot de passe Wi-Fi de la boutique dans un commentaire. Est-ce sûr ?',
          explanation: 'Relis la dernière étape, sur la différence entre invisible et secret.',
          options: [
            { label: 'Non, tout le monde peut lire le code source', correct: true },
            { label: 'Oui, les commentaires sont secrets' },
            { label: 'Oui, si la page est en ligne' },
          ],
        },
        {
          question: 'Que fait ce code : `<!-- <h2>Soldes</h2> -->` ?',
          explanation: 'La quatrième étape montre une façon d’utiliser un commentaire sur du code.',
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
          question: 'Quel code affiche une liste à puces ?',
          explanation:
            'Relis la dernière étape : elle dit ce que la liste peut contenir, et où se met le texte.',
          options: [
            { label: '`<ul><li>Fufu</li><li>Pondu</li></ul>`', correct: true },
            { label: '`<ul>Fufu Pondu</ul>`' },
            { label: '`<li><ul>Fufu</ul><ul>Pondu</ul></li>`' },
            { label: '`<list><li>Fufu</li><li>Pondu</li></list>`' },
          ],
        },
        {
          question: 'Complète la liste de courses : `<ul>___Manioc</li></ul>`',
          explanation:
            'Relis la deuxième étape : elle dit avec quelle balise s’écrit chaque élément de la liste.',
          options: [
            { label: '`<li>`', correct: true },
            { label: '`<ul>`' },
            { label: '`<item>`' },
            { label: '`<p>`' },
          ],
        },
        {
          question: 'Pour laquelle de ces listes l’ordre n’a-t-il pas d’importance ?',
          explanation: 'La première étape dit pour quel genre de liste on choisit les puces.',
          options: [
            { label: 'Les articles vendus dans une boutique', correct: true },
            { label: 'Les étapes d’une recette' },
            { label: 'Le classement d’une course' },
          ],
        },
        {
          question: 'Faut-il écrire un tiret ou un `<br>` pour chaque élément de la liste ?',
          explanation: 'La quatrième étape dit ce que le navigateur fait tout seul.',
          options: [
            { label: 'Non, le navigateur ajoute la puce et passe à la ligne', correct: true },
            { label: 'Oui, un tiret avant chaque élément' },
            { label: 'Oui, un `<br>` après chaque élément' },
          ],
        },
        {
          question: 'Où est l’erreur dans `<ul>Mes courses<li>Manioc</li></ul>` ?',
          explanation: 'Relis la dernière étape : elle dit où se met le texte d’une liste.',
          options: [
            { label: 'Du texte est écrit directement dans le `<ul>`', correct: true },
            { label: 'Il manque un `<br>` après « Manioc »' },
            { label: 'Le `<li>` doit être fermé par `</ul>`' },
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
          question: 'Quel code affiche les étapes d’une recette, numérotées 1, 2, 3 ?',
          explanation: 'Relis la première étape et l’exemple de la deuxième.',
          options: [
            { label: '`<ol><li>Piler</li><li>Cuire</li><li>Servir</li></ol>`', correct: true },
            { label: '`<ul><li>Piler</li><li>Cuire</li><li>Servir</li></ul>`' },
            { label: '`<ol>Piler Cuire Servir</ol>`' },
          ],
        },
        {
          question: 'Complète : `___<li>Piler les feuilles</li><li>Cuire</li></ol>`',
          explanation:
            'Relis la première étape : elle présente la balise des listes où l’ordre compte.',
          options: [
            { label: '`<ol>`', correct: true },
            { label: '`<ul>`' },
            { label: '`<li>`' },
            { label: '`<nl>`' },
          ],
        },
        {
          question:
            'Merveille écrit `<ol><li>1. Piler</li><li>2. Cuire</li></ol>`. Que verra-t-on ?',
          explanation: 'La troisième étape dit ce que le navigateur fait tout seul.',
          options: [
            { label: 'Chaque numéro deux fois, par exemple « 1. 1. Piler »', correct: true },
            { label: 'Une liste numérotée normale' },
            { label: 'Une liste à puces' },
          ],
        },
        {
          question: 'Quelle liste pour le classement d’une course entre élèves ?',
          explanation: 'Pose-toi la question de la dernière étape.',
          options: [
            { label: 'Une liste `<ol>`', correct: true },
            { label: 'Une liste `<ul>`' },
            { label: 'Un paragraphe par élève' },
          ],
        },
        {
          question:
            'Grâce note les plats qu’elle aime : fufu, liboke, chikwangue. Quelle liste choisir ?',
          explanation: 'Pose-toi la question de la dernière étape.',
          options: [
            { label: 'Une liste `<ul>`', correct: true },
            { label: 'Une liste `<ol>`' },
            { label: 'Un titre `<h3>`' },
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
            '`href` indique **où** mène le lien. Il s’écrit dans la balise ouvrante, sous la forme `href="adresse"`. Sans `href`, ce n’est plus un vrai lien : il ne mène nulle part.',
        },
        {
          type: 'explication',
          content:
            'Une adresse complète, qui commence par `https://`, donne le site et la page. On l’appelle une adresse **absolue**. On s’en sert surtout pour aller vers **un autre site**.',
        },
        {
          type: 'explication',
          content:
            'Choisis un texte de lien **clair** : « Voir nos prix » plutôt que « cliquez ici ». Le visiteur doit comprendre où il va avant de toucher le lien.',
        },
      ],
      quiz: [
        {
          question: 'Quel code crée un lien vers Wikipédia ?',
          explanation: 'Relis l’exemple de la deuxième étape.',
          options: [
            { label: '`<a href="https://www.wikipedia.org">Lire Wikipédia</a>`', correct: true },
            { label: '`<link href="https://www.wikipedia.org">Lire Wikipédia</link>`' },
            { label: '`<a>https://www.wikipedia.org</a>`' },
            { label: '`<href="https://www.wikipedia.org">Lire Wikipédia</href>`' },
          ],
        },
        {
          question: 'Ce lien ne mène nulle part : `<a>Voir nos prix</a>`. Pourquoi ?',
          explanation: 'La troisième étape dit ce qui arrive à un lien sans destination.',
          options: [
            { label: 'Il manque l’attribut `href`', correct: true },
            { label: 'Le texte est trop court' },
            { label: 'Il faut le fermer avec `</link>`' },
          ],
        },
        {
          question:
            'Quel texte le visiteur voit-il pour `<a href="https://www.google.com">Chercher</a>` ?',
          explanation: 'La deuxième étape dit quelle partie du lien le visiteur voit et touche.',
          options: [
            { label: 'Chercher', correct: true },
            { label: '`https://www.google.com`' },
            { label: 'Les deux' },
          ],
        },
        {
          question: 'Où indique-t-on l’adresse de destination d’un lien ?',
          explanation: 'La troisième étape dit où s’écrit la destination.',
          options: [
            { label: 'Dans l’attribut `href`', correct: true },
            { label: 'Entre `<a>` et `</a>`' },
            { label: 'Dans `<title>`' },
          ],
        },
        {
          question: 'Quel texte de lien est le plus clair ?',
          explanation: 'La dernière étape donne un conseil sur le texte des liens.',
          options: [
            { label: 'Voir les prix des pagnes', correct: true },
            { label: 'Cliquez ici' },
            { label: 'Lien' },
            { label: 'Ici' },
          ],
        },
        {
          question: 'Où mène une adresse qui commence par `https://` ?',
          explanation: 'Relis la quatrième étape.',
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
            'Utilise `target="_blank"` surtout pour les liens vers **d’autres sites** : ton visiteur garde ta page ouverte. Préviens-le dans le texte du lien, par exemple « (nouvel onglet) ». Pour tes propres pages, reste dans le même onglet.',
        },
      ],
      quiz: [
        {
          question:
            '`index.html` et `contact.html` sont dans le même dossier. Complète : `<a href="___">Nous contacter</a>`',
          explanation: 'Relis l’exemple de la deuxième étape.',
          options: [
            { label: '`contact.html`', correct: true },
            { label: '`https://contact.html`' },
            { label: '`<contact.html>`' },
            { label: '`contact`' },
          ],
        },
        {
          question:
            '`prix.html` est dans le dossier `pages`, à côté de `index.html`. Complète le lien écrit dans `index.html` : `<a href="___">Nos prix</a>`',
          explanation: 'La troisième étape montre comment écrire un fichier rangé dans un dossier.',
          options: [
            { label: '`pages/prix.html`', correct: true },
            { label: '`prix.html`' },
            { label: '`pages.prix.html`' },
          ],
        },
        {
          question: 'Quel code ouvre YouTube dans un nouvel onglet ?',
          explanation: 'Relis l’exemple de la quatrième étape.',
          options: [
            {
              label: '`<a href="https://www.youtube.com" target="_blank">YouTube</a>`',
              correct: true,
            },
            { label: '`<a target="https://www.youtube.com">YouTube</a>`' },
            { label: '`<a href="_blank">YouTube</a>`' },
          ],
        },
        {
          question: 'Comment s’appelle une adresse comme `pages/prix.html` ?',
          explanation: 'La troisième étape donne un nom à ce type d’adresse.',
          options: [
            { label: 'Un chemin relatif', correct: true },
            { label: 'Une adresse absolue' },
            { label: 'Une balise' },
          ],
        },
        {
          question: 'Pour quel lien `target="_blank"` est-il le plus utile ?',
          explanation: 'La dernière étape dit pour quels liens on l’utilise surtout.',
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
            'Les règles : un **espace** entre le nom de la balise et chaque attribut, un signe **égal**, et la valeur **entre guillemets** `"…"`. Mets toujours les guillemets : HTML les tolère parfois absents, mais c’est une source d’erreurs. Une balise peut avoir plusieurs attributs, séparés par des espaces, dans n’importe quel ordre.',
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
          question: 'Dans `<a href="contact.html">`, quel est le nom de l’attribut ?',
          explanation: 'Compare ce code avec la forme d’un attribut, à la deuxième étape.',
          options: [
            { label: '`href`', correct: true },
            { label: '`contact.html`' },
            { label: '`a`' },
          ],
        },
        {
          question: 'Quelle écriture est correcte ?',
          explanation: 'La troisième étape donne trois règles : vérifie-les une par une.',
          options: [
            { label: '`<a href="prix.html">Prix</a>`', correct: true },
            { label: '`<a href=prix.html">Prix</a>`' },
            { label: '`<a href:"prix.html">Prix</a>`' },
            { label: '`<a href "prix.html">Prix</a>`' },
          ],
        },
        {
          question: 'Où est l’erreur dans `<a>Prix</a href="prix.html">` ?',
          explanation: 'Relis la quatrième étape.',
          options: [
            { label: 'L’attribut est dans la balise fermante', correct: true },
            { label: 'Il manque un guillemet' },
            { label: '`<a>` doit s’écrire en majuscules' },
          ],
        },
        {
          question: 'Que manque-t-il dans `<a href="index.html>Accueil</a>` ?',
          explanation: 'Relis la dernière étape, sur l’erreur la plus fréquente.',
          options: [
            { label: 'Un guillemet', correct: true },
            { label: 'Un signe égal' },
            { label: 'La barre oblique de fermeture' },
          ],
        },
        {
          question: 'Une balise peut-elle avoir plusieurs attributs ?',
          explanation: 'Regarde l’exemple de la deuxième étape : compte ses attributs.',
          options: [
            { label: 'Oui, séparés par des espaces', correct: true },
            { label: 'Non, un seul' },
            { label: 'Oui, séparés par des virgules' },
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
          question: 'Quel code affiche l’image `pagne.jpg` ?',
          explanation: 'Relis l’exemple de la deuxième étape, puis la troisième étape.',
          options: [
            { label: '`<img src="pagne.jpg" alt="Pagne wax jaune">`', correct: true },
            { label: '`<img href="pagne.jpg" alt="Pagne wax jaune">`' },
            { label: '`<photo src="pagne.jpg">`' },
            { label: '`<img>pagne.jpg</img>`' },
          ],
        },
        {
          question: 'Complète : `<img ___="logo.png" alt="Logo de la boutique">`',
          explanation: 'La troisième étape présente l’attribut qui indique le fichier.',
          options: [
            { label: '`src`', correct: true },
            { label: '`href`' },
            { label: '`alt`' },
            { label: '`file`' },
          ],
        },
        {
          question: 'Où est l’erreur dans `<img src="logo.png" alt="Logo"></img>` ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`</img>` ne doit pas être écrit', correct: true },
            { label: 'Il manque `href`' },
            { label: '`alt` doit être vide' },
          ],
        },
        {
          question: 'À quoi sert l’attribut `alt` ?',
          explanation: 'La quatrième étape cite plusieurs situations où ce texte sert.',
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
          question: 'Quel texte `alt` est le meilleur pour la photo d’un pagne ?',
          explanation: 'La cinquième étape donne de bons et de mauvais exemples.',
          options: [
            { label: 'Pagne wax rouge à motifs de fleurs', correct: true },
            { label: 'image' },
            { label: 'photo1.jpg' },
            { label: 'Cliquez ici' },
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
            'Certains caractères ont un sens spécial en HTML. Par exemple, `<` annonce une balise. Si tu écris « la balise `<p>` » dans un paragraphe, le navigateur croit qu’un nouveau paragraphe commence.',
        },
        {
          type: 'explication',
          content:
            'Pour afficher ces caractères, on utilise des **entités** : un petit code qui commence par `&` et finit par `;`. Les plus utiles : `&lt;` pour `<` (*less than*, plus petit), `&gt;` pour `>` (*greater than*, plus grand) et `&amp;` pour `&`.',
        },
        {
          type: 'exemple',
          content:
            'Le navigateur affiche « Pour un paragraphe, écris `<p>`. » puis « Pagnes & Tissus » :',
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
          question: 'Complète pour afficher le texte « `<h1>` » : `<p>___h1&gt;</p>`',
          explanation: 'Relis la deuxième étape, qui présente les entités les plus utiles.',
          options: [
            { label: '`&lt;`', correct: true },
            { label: '`&gt;`' },
            { label: '`&amp;`' },
            { label: '`&inf;`' },
          ],
        },
        {
          question: 'Qu’affiche le navigateur pour `<p>Pagnes &amp; Tissus</p>` ?',
          explanation: 'Relis l’exemple de la troisième étape.',
          options: [
            { label: 'Pagnes & Tissus', correct: true },
            { label: 'Pagnes `&amp;` Tissus' },
            { label: 'Pagnes Tissus' },
          ],
        },
        {
          question: 'Quel code affiche le texte « Écris `<p>` pour un paragraphe » ?',
          explanation:
            'La première étape explique pourquoi certains caractères ne s’écrivent pas tels quels.',
          options: [
            { label: '`<p>Écris &lt;p&gt; pour un paragraphe</p>`', correct: true },
            { label: '`<p>Écris <p> pour un paragraphe</p>`' },
            { label: '`<p>Écris &p; pour un paragraphe</p>`' },
          ],
        },
        {
          question: 'À quoi sert `&nbsp;` ?',
          explanation: 'La quatrième étape montre un prix qui doit rester sur une seule ligne.',
          options: [
            { label: 'À empêcher un retour à la ligne entre deux mots', correct: true },
            { label: 'À créer un nouveau paragraphe' },
            { label: 'À afficher un point d’exclamation' },
          ],
        },
        {
          question: 'Avec `<meta charset="utf-8">`, comment écrire « Kevin a gagné » ?',
          explanation: 'La dernière étape rappelle le rôle d’une ligne vue au début du cours.',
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
            '`<hr>`, de *horizontal rule*, marque un **changement de sujet** dans la page. Le navigateur l’affiche en général comme une **ligne horizontale**. C’est une balise orpheline : pas de `</hr>`.',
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
          question: 'Que fait `<hr>` ?',
          explanation: 'Relis la première étape et l’exemple qui la suit.',
          options: [
            { label: 'Une ligne horizontale qui sépare deux sujets', correct: true },
            { label: 'Un retour à la ligne dans un paragraphe' },
            { label: 'Une citation' },
          ],
        },
        {
          question: 'Quel code affiche l’avis de Christelle comme une citation ?',
          explanation: 'La troisième étape dit quelle balise sert aux mots de quelqu’un d’autre.',
          options: [
            { label: '`<blockquote><p>Très beaux pagnes !</p></blockquote>`', correct: true },
            { label: '`<hr><p>Très beaux pagnes !</p></hr>`' },
            { label: '`<h1>Très beaux pagnes !</h1>`' },
          ],
        },
        {
          question:
            'Où est l’erreur dans `<p>Livraison à Gombe.</p><hr></hr><p>Ouvert le samedi.</p>` ?',
          explanation: 'Relis la première étape.',
          options: [
            { label: '`</hr>` ne doit pas être écrit', correct: true },
            { label: 'Il faut un `<br>` à la place des paragraphes' },
            { label: '`<hr>` doit être dans un `<p>`' },
          ],
        },
        {
          question: 'Comment le navigateur affiche-t-il `<blockquote>`, sans CSS ?',
          explanation: 'Relis la troisième étape.',
          options: [
            { label: 'Décalé vers la droite', correct: true },
            { label: 'En rouge' },
            { label: 'En gros, comme un titre' },
          ],
        },
        {
          question:
            'Patient veut seulement décaler un paragraphe vers la droite, sans citation. Doit-il utiliser `<blockquote>` ?',
          explanation: 'La dernière étape dit comment choisir ces balises.',
          options: [
            { label: 'Non, ce n’est pas une citation', correct: true },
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
          question:
            'Kevin écrit `<ul><li>Fufu</li></ul>` sur une ligne, et Awa le même code sur trois lignes, bien indenté. Leurs pages sont-elles différentes ?',
          explanation: 'La première étape dit ce que le navigateur regarde, et ce qu’il ignore.',
          options: [
            { label: 'Non, elles affichent exactement la même chose', correct: true },
            { label: 'Oui, la liste d’Awa est décalée à droite' },
            { label: 'Oui, la page de Kevin affiche une erreur' },
          ],
        },
        {
          question:
            'Tu écris `<ul><li>Fufu</li></ul>` avec un `<li>` par ligne. De combien d’espaces décales-tu le `<li>` ?',
          explanation: 'Relis la deuxième étape et l’exemple qui la suit.',
          options: [{ label: '2', correct: true }, { label: '0' }, { label: '10' }],
        },
        {
          question: 'Quel lien vers la page des prix suit les bonnes habitudes ?',
          explanation:
            'Vérifie deux conseils de la dernière étape : l’écriture des balises et le nom des fichiers.',
          options: [
            { label: '`<a href="mes-prix.html">Nos prix</a>`', correct: true },
            { label: '`<A HREF="Mes Prix.html">Nos prix</A>`' },
            { label: '`<a href="mes prix.html">Nos prix</a>`' },
          ],
        },
        {
          question: 'Que décale-t-on avec l’indentation ?',
          explanation: 'La deuxième étape dit ce qu’on décale, et pourquoi.',
          options: [
            { label: 'Ce qui est à l’intérieur d’un autre élément', correct: true },
            { label: 'Seulement les titres' },
            { label: 'Le texte important' },
          ],
        },
        {
          question: 'À quoi sert surtout un code lisible ?',
          explanation: 'La première étape dit à qui sert la mise en page du code.',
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
          question: 'Dans quelle partie de la page met-on `<title>` et `<meta charset="utf-8">` ?',
          explanation: 'Revois la leçon « Le titre de l’onglet et les accents ».',
          options: [
            { label: 'Dans `<head>`', correct: true },
            { label: 'Dans `<body>`' },
            { label: 'Avant `<!DOCTYPE html>`' },
          ],
        },
        {
          question: 'Quel code pour les étapes d’une recette ?',
          explanation: 'Revois la leçon « Les listes numérotées ».',
          options: [
            { label: '`<ol><li>Laver</li><li>Cuire</li></ol>`', correct: true },
            { label: '`<ul><li>Laver</li><li>Cuire</li></ul>`' },
            { label: '`<blockquote>Laver, cuire</blockquote>`' },
          ],
        },
        {
          question: 'Quel code crée un lien vers la page `menu.html` ?',
          explanation: 'Revois la leçon « Liens vers mes autres pages ».',
          options: [
            { label: '`<a href="menu.html">Voir le menu</a>`', correct: true },
            { label: '`<a src="menu.html">Voir le menu</a>`' },
            { label: '`<link href="menu.html">Voir le menu</link>`' },
            { label: '`<a>menu.html</a>`' },
          ],
        },
        {
          question:
            'Complète pour que l’image soit décrite si elle ne charge pas : `<img src="liboke.jpg" ___="Liboke de poisson">`',
          explanation: 'Revois la leçon « Les images ».',
          options: [{ label: '`alt`', correct: true }, { label: '`src`' }, { label: '`href`' }],
        },
        {
          question: 'Quelle balise indique qu’un mot est important ?',
          explanation: 'Revois la leçon « Mettre le texte en valeur ».',
          options: [
            { label: '`<strong>`', correct: true },
            { label: '`<em>`' },
            { label: '`<hr>`' },
            { label: '`<br>`' },
          ],
        },
        {
          question: 'Combien de titres `<h1>` conseille-t-on par page ?',
          explanation: 'Revois la leçon « Les titres ».',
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
- une image du fichier \`pagne.jpg\`, avec un texte alternatif ;
- un lien « Nous contacter » vers la page \`contact.html\`.`,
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
        label: 'Une image affiche le fichier `pagne.jpg`',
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
        label: 'Un lien mène à la page `contact.html`',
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
