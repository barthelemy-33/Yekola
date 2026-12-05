import { test } from '@japa/runner'
import { scoreExercise } from '#services/exercise_grader'

function results(total: number, passed: number) {
  const list: boolean[] = []
  for (let i = 0; i < total; i++) {
    list.push(i < passed)
  }
  return list
}

test.group('Services | scoreExercise (seuil 70 %)', () => {
  const CASES = [
    { total: 4, passed: 3, score: 75, ok: true },
    { total: 4, passed: 2, score: 50, ok: false },
    { total: 3, passed: 2, score: 66, ok: false },
    { total: 10, passed: 7, score: 70, ok: true },
    { total: 10, passed: 6, score: 60, ok: false },
    { total: 1, passed: 1, score: 100, ok: true },
    { total: 0, passed: 0, score: 0, ok: false },
  ]
  for (const item of CASES) {
    test(`${item.passed}/${item.total} → ${item.score} %, réussi : ${item.ok}`, ({ assert }) => {
      const score = scoreExercise(results(item.total, item.passed), 70)
      assert.equal(score.score, item.score)
      assert.equal(score.passed, item.ok)
      assert.equal(score.passedCount, item.passed)
    })
  }
})
