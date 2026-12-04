import { test } from '@japa/runner'
import { ContentValidationError, validateContent } from '#services/content/validate_content'
import { sampleContent } from '#tests/helpers/content'

/**
 * Renvoie la liste des erreurs, ou [] si le contenu est valide.
 */
function errorsOf(action: () => void) {
  try {
    action()
  } catch (error) {
    if (error instanceof ContentValidationError) {
      return error.errors
    }
    throw error
  }
  return []
}

function firstLevel(content: ReturnType<typeof sampleContent>) {
  return content[0].levels[0]
}

test.group('Contenu | validateContent', () => {
  test("le contenu d'exemple est valide", ({ assert }) => {
    assert.deepEqual(
      errorsOf(() => validateContent('fr', sampleContent())),
      []
    )
  })

  test('une question sans bonne réponse est refusée', ({ assert }) => {
    const content = sampleContent()
    for (const option of firstLevel(content).lessons[0].quiz[0].options) {
      option.correct = false
    }

    const errors = errorsOf(() => validateContent('fr', content))
    assert.lengthOf(errors, 1)
    assert.include(errors[0], 'html/debutant/introduction : question 1, aucune bonne réponse')
  })

  test('une question avec deux bonnes réponses est refusée', ({ assert }) => {
    const content = sampleContent()
    for (const option of firstLevel(content).lessons[1].quiz[0].options) {
      option.correct = true
    }

    const errors = errorsOf(() => validateContent('fr', content))
    assert.include(errors.join('\n'), 'bonnes réponses (une seule autorisée)')
  })

  test('langue inconnue refusée', ({ assert }) => {
    const errors = errorsOf(() => validateContent('de', sampleContent()))
    assert.include(errors.join('\n'), 'langue « de » inconnue')
  })

  test('le niveau débutant doit commencer par une introduction', ({ assert }) => {
    const content = sampleContent()
    firstLevel(content).lessons[0].kind = 'lecon'

    const errors = errorsOf(() => validateContent('fr', content))
    assert.include(errors.join('\n'), 'la première leçon doit être de type « intro »')
  })

  test('slug de leçon en double refusé', ({ assert }) => {
    const content = sampleContent()
    firstLevel(content).lessons[2].slug = 'les-balises'

    const errors = errorsOf(() => validateContent('fr', content))
    assert.include(errors.join('\n'), 'slug de leçon en double')
  })

  test('une leçon sans QCM est refusée', ({ assert }) => {
    const content = sampleContent()
    firstLevel(content).lessons[1].quiz = []

    const errors = errorsOf(() => validateContent('fr', content))
    assert.include(errors.join('\n'), "la leçon n'a pas de QCM")
  })

  test('un exercice sans vérification est refusé', ({ assert }) => {
    const content = sampleContent()
    firstLevel(content).exercise.checks = []

    const errors = errorsOf(() => validateContent('fr', content))
    assert.include(errors.join('\n'), 'aucune vérification automatique')
  })

  test('toutes les erreurs sont listées en une fois', ({ assert }) => {
    const content = sampleContent()
    firstLevel(content).lessons[1].quiz = []
    firstLevel(content).exercise.checks = []
    firstLevel(content).lessons[0].steps[0].content = ' '

    const errors = errorsOf(() => validateContent('fr', content))
    assert.lengthOf(errors, 3)
  })
})
