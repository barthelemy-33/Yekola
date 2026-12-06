// Contenu volontairement invalide : la question n’a aucune bonne réponse.
import { defineLevel } from '#services/content/define'

export default defineLevel({
  title: 'Débutant',
  lessons: [
    {
      slug: 'introduction',
      kind: 'intro',
      title: "C'est quoi CSS ?",
      steps: [{ type: 'explication', content: 'CSS met en forme le HTML.' }],
      quiz: [
        {
          question: 'À quoi sert CSS ?',
          options: [{ label: 'À la mise en forme' }, { label: 'À la structure' }],
        },
        {
          question: 'CSS s’écrit dans un fichier…',
          options: [{ label: '.css', correct: true }, { label: '.doc' }],
        },
        {
          question: 'Une règle CSS commence par…',
          options: [{ label: 'un sélecteur', correct: true }, { label: 'un nombre' }],
        },
        {
          question: 'Les déclarations sont entre…',
          options: [{ label: '{ et }', correct: true }, { label: '( et )' }],
        },
        {
          question: 'Une déclaration se termine par…',
          options: [{ label: ';', correct: true }, { label: ',' }],
        },
      ],
    },
  ],
  exercise: {
    title: 'Un titre rouge',
    instructions: 'Colore le titre h1 en rouge.',
    language: 'css',
    checks: [
      {
        label: 'h1 est rouge',
        kind: 'css_property',
        selector: 'h1',
        property: 'color',
        values: ['red', '#ff0000', '#f00'],
      },
    ],
    solution: 'h1 { color: red; }',
  },
})
