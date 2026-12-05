import { test } from '@japa/runner'
import { checkAnswers, gradeQuiz, type GradableQuestion } from '#services/quiz_grader'

/**
 * n questions ; pour la question i, l'option 10*i est la bonne,
 * 10*i + 1 et 10*i + 2 sont fausses.
 */
function makeQuestions(count: number): GradableQuestion[] {
  const questions: GradableQuestion[] = []
  for (let i = 1; i <= count; i++) {
    questions.push({
      id: i,
      explanation: `Explication ${i}`,
      options: [
        { id: 10 * i, isCorrect: true },
        { id: 10 * i + 1, isCorrect: false },
        { id: 10 * i + 2, isCorrect: false },
      ],
    })
  }
  return questions
}

function answers(count: number, wrong: number) {
  const list = []
  for (let i = 1; i <= count; i++) {
    let optionId = 10 * i
    if (i <= wrong) {
      optionId = 10 * i + 1
    }
    list.push({ questionId: i, optionId })
  }
  return list
}

test.group('Services | gradeQuiz', () => {
  const CASES = [
    { count: 2, wrong: 0, score: 100, passed: true },
    { count: 2, wrong: 1, score: 50, passed: false },
    { count: 3, wrong: 1, score: 66, passed: false },
    { count: 4, wrong: 1, score: 75, passed: false },
    { count: 5, wrong: 1, score: 80, passed: true },
    { count: 5, wrong: 2, score: 60, passed: false },
    { count: 10, wrong: 2, score: 80, passed: true },
  ]
  for (const item of CASES) {
    test(`${item.count - item.wrong}/${item.count} → ${item.score} %, réussi : ${item.passed}`, ({
      assert,
    }) => {
      const grade = gradeQuiz(makeQuestions(item.count), answers(item.count, item.wrong), 80)
      assert.equal(grade.score, item.score)
      assert.equal(grade.passed, item.passed)
      assert.equal(grade.correctCount, item.count - item.wrong)
    })
  }

  test('réussite : bonne réponse révélée pour chaque question, même ratée', ({ assert }) => {
    const grade = gradeQuiz(makeQuestions(5), answers(5, 1), 80)
    assert.deepEqual(grade.results[0], {
      questionId: 1,
      correct: false,
      explanation: 'Explication 1',
      correctOptionId: 10,
    })
    assert.equal(grade.results[4].correctOptionId, 50)
  })

  test('échec : aucune bonne réponse révélée', ({ assert }) => {
    const grade = gradeQuiz(makeQuestions(2), answers(2, 1), 80)
    for (const result of grade.results) {
      assert.notProperty(result, 'correctOptionId')
    }
    assert.equal(grade.results[0].explanation, 'Explication 1')
  })
})

test.group('Services | checkAnswers', () => {
  test('réponses complètes et cohérentes : aucune erreur', ({ assert }) => {
    assert.deepEqual(checkAnswers(makeQuestions(3), answers(3, 1)), [])
  })

  test('détecte question manquante, en double, inconnue et option étrangère', ({ assert }) => {
    const errors = checkAnswers(makeQuestions(3), [
      { questionId: 1, optionId: 10 },
      { questionId: 1, optionId: 11 },
      { questionId: 2, optionId: 30 },
      { questionId: 99, optionId: 990 },
    ])
    const rules: string[] = []
    for (const error of errors) {
      rules.push(error.rule)
    }
    assert.sameMembers(rules, [
      'quiz.duplicateQuestion',
      'quiz.unknownOption',
      'quiz.unknownQuestion',
      'quiz.missingAnswer',
    ])
  })
})
