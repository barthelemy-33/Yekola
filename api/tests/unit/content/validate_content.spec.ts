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

  test('vérifications : kind inconnu ou étranger au langage refusé', ({ assert }) => {
    const content = sampleContent()
    const checks = firstLevel(content).exercise.checks as unknown as Record<string, unknown>[]
    checks.push({ label: 'x', kind: 'html_magic', selector: 'h1' })
    checks.push({ label: 'x', kind: 'css_rule_exists', selector: 'h1' })

    const errors = errorsOf(() => validateContent('fr', content)).join('\n')
    assert.include(errors, 'vérification « html_magic » impossible pour un exercice html')
    assert.include(errors, 'vérification « css_rule_exists » impossible pour un exercice html')
  })

  test('vérifications : paramètres invalides refusés', ({ assert }) => {
    const content = sampleContent()
    const checks = firstLevel(content).exercise.checks as unknown as Record<string, unknown>[]
    checks.push({ label: 'x', kind: 'html_element_exists', selector: 'h1[' })
    checks.push({ label: 'x', kind: 'html_element_count', selector: 'p' })
    checks.push({ label: 'x', kind: 'html_element_text', selector: 'p', text: ' ', match: 'like' })

    const errors = errorsOf(() => validateContent('fr', content)).join('\n')
    assert.include(errors, 'sélecteur invalide')
    assert.include(errors, 'min ou max obligatoire')
    assert.include(errors, 'texte attendu manquant')
    assert.include(errors, "match doit valoir 'contains' ou 'equals'")
  })

  test('vérifications JS : valeurs non JSON refusées', ({ assert }) => {
    const content = sampleContent()
    const exercise = firstLevel(content).exercise
    exercise.language = 'js'
    exercise.checks = [
      // @ts-expect-error valeur volontairement invalide (fonction)
      { label: 'x', kind: 'js_function_returns', function: 'add', args: [() => 1], expected: 3 },
      { label: 'x', kind: 'js_variable_equals', variable: '1abc', expected: 1 },
      { label: 'x', kind: 'js_console_output', lines: [] },
    ]

    const errors = errorsOf(() => validateContent('fr', content)).join('\n')
    assert.include(errors, 'args doit être une liste de valeurs JSON')
    assert.include(errors, 'nom de variable invalide')
    assert.include(errors, 'lines doit être une liste de textes')
  })

  test('exercice CSS : chaque sélecteur vérifié vise un élément de l’aperçu', ({ assert }) => {
    const content = sampleContent()
    const exercise = firstLevel(content).exercise
    exercise.language = 'css'
    exercise.previewHtml =
      '<nav><a href="#">Accueil</a></nav><h1>Titre</h1><p class="prix">1 000 FC</p>'
    exercise.solution = 'h1 { color: red }'
    exercise.checks = [
      { label: 'ok', kind: 'css_rule_exists', selector: 'h1' },
      { label: 'ok', kind: 'css_rule_exists', selector: '.prix' },
      { label: 'ok', kind: 'css_rule_exists', selector: 'nav > a' },
      // pseudo-classes d'état et pseudo-éléments ignorés pour la recherche
      { label: 'ok', kind: 'css_rule_exists', selector: 'a:hover' },
      { label: 'ok', kind: 'css_rule_exists', selector: 'nav a:focus-visible' },
      { label: 'ok', kind: 'css_rule_exists', selector: 'p::before' },
      { label: 'ok', kind: 'css_rule_exists', selector: ':root' },
      {
        label: 'ok',
        kind: 'css_property',
        selector: 'h1',
        property: 'color',
        media: '(min-width: 1px)',
      },
      // aucun élément visé
      { label: 'x', kind: 'css_rule_exists', selector: 'table' },
      { label: 'x', kind: 'css_rule_exists', selector: '.promo' },
      { label: 'x', kind: 'css_rule_exists', selector: 'h1 > a' },
      // impossible à chercher
      { label: 'x', kind: 'css_rule_exists', selector: 'h1[' },
    ]

    const errors = errorsOf(() => validateContent('fr', content))
    assert.deepEqual(errors, [
      "fr/html/debutant/exercice : vérification 9 : le sélecteur « table » ne vise aucun élément de la page d'aperçu",
      "fr/html/debutant/exercice : vérification 10 : le sélecteur « .promo » ne vise aucun élément de la page d'aperçu",
      "fr/html/debutant/exercice : vérification 11 : le sélecteur « h1 > a » ne vise aucun élément de la page d'aperçu",
      "fr/html/debutant/exercice : vérification 12 : sélecteur « h1[ » impossible à chercher dans la page d'aperçu",
    ])
  })

  test('exercice CSS sans page d’aperçu refusé', ({ assert }) => {
    const content = sampleContent()
    const exercise = firstLevel(content).exercise
    exercise.language = 'css'
    exercise.checks = [{ label: 'x', kind: 'css_rule_exists', selector: 'h1' }]

    const errors = errorsOf(() => validateContent('fr', content)).join('\n')
    assert.include(errors, 'previewHtml manquant')
  })

  test('media : réservé aux vérifications CSS, jamais vide', ({ assert }) => {
    const content = sampleContent()
    const checks = firstLevel(content).exercise.checks as unknown as Record<string, unknown>[]
    checks.push({
      label: 'x',
      kind: 'html_element_exists',
      selector: 'h1',
      media: '(min-width: 1px)',
    })

    let errors = errorsOf(() => validateContent('fr', content)).join('\n')
    assert.include(errors, 'media est réservé aux vérifications CSS')

    const cssContent = sampleContent()
    const exercise = firstLevel(cssContent).exercise
    exercise.language = 'css'
    exercise.previewHtml = '<h1>x</h1>'
    exercise.checks = [{ label: 'x', kind: 'css_rule_exists', selector: 'h1', media: ' ' }]
    errors = errorsOf(() => validateContent('fr', cssContent)).join('\n')
    assert.include(errors, 'media vide')
  })

  test('previewHtml réservé aux exercices CSS', ({ assert }) => {
    const content = sampleContent()
    firstLevel(content).exercise.previewHtml = '<h1>x</h1>'

    const errors = errorsOf(() => validateContent('fr', content)).join('\n')
    assert.include(errors, 'previewHtml est réservé aux exercices CSS')
  })

  test('catégorie de cours et type d’exercice inconnus refusés', ({ assert }) => {
    const content = sampleContent()
    // @ts-expect-error valeur volontairement invalide
    content[0].category = 'cuisine'
    // @ts-expect-error valeur volontairement invalide
    firstLevel(content).exercise.type = 'quiz'

    const errors = errorsOf(() => validateContent('fr', content)).join('\n')
    assert.include(errors, 'catégorie inconnue (attendu : programmation, bureautique)')
    assert.include(errors, "type d'exercice inconnu (attendu : code)")
  })

  test('QCM de moins de 5 questions refusé', ({ assert }) => {
    const content = sampleContent()
    firstLevel(content).lessons[1].quiz.splice(4, 1)

    const errors = errorsOf(() => validateContent('fr', content))
    assert.deepEqual(errors, [
      'fr/html/debutant/les-balises : le QCM a 4 question(s), il en faut au moins 5',
    ])
  })
})
