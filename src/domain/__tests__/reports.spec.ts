import { expect, test } from 'vitest'
import { goalProgress } from '../goals'
import { completionsByYear, timeline } from '../reports'
import { makePlaythrough } from './factories'

const on = (...dates: string[]) => dates.map((completedAt) => makePlaythrough({ completedAt }))

test('conta as zeradas por ano, do mais novo para o mais antigo', () => {
  expect(completionsByYear(on('2024-04-01', '2026-01-01', '2024-04-01'))).toEqual([
    { year: 2026, count: 1 },
    { year: 2024, count: 2 },
  ])
  expect(completionsByYear([])).toEqual([])
})

test('a linha do tempo tem doze meses, com o primeiro e o último dia do ano', () => {
  const months = timeline(on('2026-01-01', '2026-01-01', '2026-12-31', '2025-12-31'), 2026)

  expect(months.map((month) => month.length)).toEqual([2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1])
})

test('dentro do mês, as mais antigas vêm primeiro', () => {
  const months = timeline(on('2026-03-20', '2026-03-05', '2025-03-05'), 2026)

  expect(months[2]?.map((playthrough) => playthrough.completedAt)).toEqual([
    '2026-03-05',
    '2026-03-20',
  ])
})

test('o progresso da meta é nulo sem meta', () => {
  expect(goalProgress(undefined, 5)).toBeNull()
})

test.each([
  [20, 5, { remaining: 15, percent: 25, reached: false }],
  [4, 6, { remaining: 0, percent: 100, reached: true }],
  [3, 3, { remaining: 0, percent: 100, reached: true }],
])('meta de %i com %i zeradas', (target, completed, expected) => {
  expect(goalProgress(target, completed)).toEqual({ target, completed, ...expected })
})
