import { test } from '@japa/runner'
import { shuffle } from '#services/shuffle'

test.group('Services | shuffle', () => {
  test('garde les mêmes éléments et ne modifie pas le tableau d’origine', ({ assert }) => {
    const items = [1, 2, 3, 4, 5]
    const result = shuffle(items)

    assert.sameMembers(result, items)
    assert.deepEqual(items, [1, 2, 3, 4, 5])
  })

  test('produit plusieurs ordres différents', ({ assert }) => {
    const orders = new Set<string>()
    for (let i = 0; i < 50; i++) {
      orders.add(shuffle([1, 2, 3]).join(','))
    }
    assert.isAbove(orders.size, 1)
  })

  test('tableau vide ou à un élément', ({ assert }) => {
    assert.deepEqual(shuffle([]), [])
    assert.deepEqual(shuffle(['a']), ['a'])
  })
})
