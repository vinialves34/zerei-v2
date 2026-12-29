import { expect, test } from 'vitest'
import { paginate } from '../pagination'

const items = Array.from({ length: 11 }, (_, index) => index)

test('mostra dez itens por página', () => {
  expect(paginate(items, 1).items).toHaveLength(10)
  expect(paginate(items, 2)).toEqual({ items: [10], current: 2, lastPage: 2 })
  expect(paginate([], 1)).toEqual({ items: [], current: 1, lastPage: 1 })
})

test('uma página inválida cai na mais próxima', () => {
  expect(paginate(items, 99).current).toBe(2)
  expect(paginate(items, -1).current).toBe(1)
  expect(paginate(items, Number.NaN).current).toBe(1)
})
