import type { CourseContent } from '#types/content'

/**
 * Petit jeu de contenu pour le développement et les tests :
 * le cours HTML, niveau débutant, 3 leçons et l'exercice de fin de niveau.
 * Le vrai contenu des cours vivra dans content/fr/ (étape « contenu réel »).
 */
export const sampleContentFr: CourseContent[] = [
  {
    slug: 'html',
    title: 'HTML',
    description: 'Apprends à structurer tes pages web avec les balises HTML.',
    icon: 'html',
    levels: [
      {
        difficulty: 'debutant',
        title: 'Débutant',
        lessons: [
          {
            slug: 'introduction',
            kind: 'intro',
            title: "C'est quoi HTML ?",
            steps: [
              {
                type: 'explication',
                content:
                  'HTML est le langage qui **structure** une page web : titres, paragraphes, liens, images…',
              },
              {
                type: 'exemple',
                content: 'Voici une page HTML minimale :',
                code: '<!DOCTYPE html>\n<html>\n  <body>\n    <p>Bonjour !</p>\n  </body>\n</html>',
                codeLanguage: 'html',
              },
            ],
            quiz: [
              {
                question: 'À quoi sert HTML ?',
                explanation: 'HTML structure le contenu ; le style vient de CSS.',
                options: [
                  { label: 'Structurer le contenu d’une page web', correct: true },
                  { label: 'Mettre des couleurs sur une page' },
                  { label: 'Stocker des données sur un serveur' },
                ],
              },
              {
                question: 'HTML est-il un langage de programmation ?',
                options: [
                  { label: 'Oui' },
                  { label: 'Non, c’est un langage de balisage', correct: true },
                ],
              },
              {
                question: 'Que signifie le « M » de HTML ?',
                explanation: 'HTML veut dire HyperText Markup Language.',
                options: [
                  { label: 'Markup', correct: true },
                  { label: 'Machine' },
                  { label: 'Mobile' },
                ],
              },
              {
                question: 'Avec quoi ouvre-t-on une page HTML pour la voir ?',
                options: [
                  { label: 'Un navigateur web', correct: true },
                  { label: 'Une calculatrice' },
                  { label: 'Un lecteur de musique' },
                ],
              },
              {
                question: 'Quelle extension a un fichier HTML ?',
                options: [{ label: '.html', correct: true }, { label: '.exe' }, { label: '.mp3' }],
              },
            ],
          },
          {
            slug: 'les-balises',
            kind: 'lecon',
            title: 'Les balises',
            steps: [
              {
                type: 'explication',
                content:
                  'Une balise s’ouvre avec `<nom>` et se ferme avec `</nom>`. Le contenu se place entre les deux.',
              },
              {
                type: 'exemple',
                content: 'Un paragraphe :',
                code: '<p>Je suis un paragraphe.</p>',
                codeLanguage: 'html',
              },
            ],
            quiz: [
              {
                question: 'Comment ferme-t-on la balise <p> ?',
                options: [
                  { label: '<p/>' },
                  { label: '</p>', correct: true },
                  { label: '<end p>' },
                ],
              },
              {
                question: 'Où se place le texte d’un paragraphe ?',
                options: [
                  { label: 'Entre la balise ouvrante et la balise fermante', correct: true },
                  { label: 'Avant la balise ouvrante' },
                  { label: 'Après la balise fermante' },
                ],
              },
              {
                question: 'Quels caractères entourent le nom d’une balise ?',
                options: [
                  { label: '< et >', correct: true },
                  { label: '( et )' },
                  { label: '[ et ]' },
                ],
              },
              {
                question: 'Une balise fermante contient…',
                options: [
                  { label: 'une barre oblique /', correct: true },
                  { label: 'un point-virgule ;' },
                  { label: 'un dièse #' },
                ],
              },
              {
                question: 'Quelle balise sert à écrire un paragraphe ?',
                options: [
                  { label: '<p>', correct: true },
                  { label: '<para>' },
                  { label: '<text>' },
                ],
              },
            ],
          },
          {
            slug: 'les-titres',
            kind: 'lecon',
            title: 'Les titres',
            steps: [
              {
                type: 'explication',
                content: 'Il existe 6 niveaux de titres, de `<h1>` (le plus important) à `<h6>`.',
              },
              {
                type: 'exemple',
                content: 'Un titre principal et un sous-titre :',
                code: '<h1>Yekola</h1>\n<h2>Apprendre le web</h2>',
                codeLanguage: 'html',
              },
            ],
            quiz: [
              {
                question: 'Quelle balise donne le titre le plus important ?',
                options: [
                  { label: '<h6>' },
                  { label: '<title>' },
                  { label: '<h1>', correct: true },
                ],
              },
              {
                question: 'Combien de niveaux de titres existe-t-il ?',
                options: [{ label: '6', correct: true }, { label: '3' }, { label: '10' }],
              },
              {
                question: 'Quelle balise est la moins importante ?',
                options: [{ label: '<h6>', correct: true }, { label: '<h1>' }, { label: '<h3>' }],
              },
              {
                question: 'Un sous-titre juste sous un <h1> s’écrit plutôt avec…',
                options: [{ label: '<h2>', correct: true }, { label: '<h6>' }, { label: '<p>' }],
              },
              {
                question: 'Comment ferme-t-on un titre <h1> ?',
                options: [{ label: '</h1>', correct: true }, { label: '<h1/>' }, { label: '</h>' }],
              },
            ],
          },
        ],
        exercise: {
          title: 'Ta première page',
          instructions:
            'Écris un titre principal « Bonjour Yekola » et, en dessous, un paragraphe qui te présente.',
          language: 'html',
          starterCode: '<!-- Écris ton code ici -->\n',
          checks: [
            {
              label: 'Un titre <h1> contient « Bonjour Yekola »',
              kind: 'html_element_text',
              selector: 'h1',
              text: 'Bonjour Yekola',
              hint: 'Le titre principal s’écrit avec la balise <h1>.',
            },
            {
              label: 'Un paragraphe <p> existe',
              kind: 'html_element_exists',
              selector: 'p',
              hint: 'Un paragraphe s’écrit avec <p>…</p>.',
            },
          ],
          solution: '<h1>Bonjour Yekola</h1>\n<p>Je m’appelle Awa et j’apprends le web.</p>',
        },
      },
    ],
  },
]
