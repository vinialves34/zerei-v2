import { expect, test } from 'vitest'
import { achievements } from '../achievements'
import type { Playthrough } from '../types'
import { makePlaythrough } from './factories'

const unlocked = (playthroughs: Playthrough[]) =>
  achievements(playthroughs)
    .filter((achievement) => achievement.unlocked)
    .map((achievement) => achievement.id)

const on = (...dates: string[]) => dates.map((completedAt) => makePlaythrough({ completedAt }))

test('lista todas, bloqueadas para quem não tem zeradas', () => {
  expect(achievements([])).toHaveLength(4)
  expect(unlocked([])).toEqual([])
})

test('uma platina desbloqueia a primeira platina', () => {
  expect(unlocked([makePlaythrough({ completionLevel: 'full' })])).toEqual([])
  expect(unlocked([makePlaythrough({ completionLevel: 'platinum' })])).toEqual(['first-platinum'])
})

test('dez zeradas contam só dentro do mesmo ano', () => {
  const nine = on(...Array.from({ length: 9 }, (_, index) => `2026-0${index + 1}-01`))

  expect(unlocked([...nine, ...on('2025-12-31')])).not.toContain('ten-in-a-year')
  expect(unlocked([...nine, ...on('2026-12-31')])).toContain('ten-in-a-year')
})

test('três zeradas precisam caber em sete dias seguidos', () => {
  expect(unlocked(on('2026-03-01', '2026-03-04', '2026-03-08'))).toEqual([])
  expect(unlocked(on('2026-03-07', '2026-03-01', '2026-03-04'))).toEqual(['three-in-a-week'])
  expect(unlocked(on('2026-03-01', '2026-03-01', '2026-03-01'))).toEqual(['three-in-a-week'])
  expect(unlocked(on('2025-12-29', '2026-01-01', '2026-01-04'))).toEqual(['three-in-a-week'])
})

test('cinco plataformas precisam ser diferentes', () => {
  const four = (['pc', 'ps5', 'switch', 'xbox-series', 'pc'] as const).map((platform, index) =>
    makePlaythrough({ platform, completedAt: `2026-0${index + 1}-01` }),
  )

  expect(unlocked(four)).toEqual([])
  expect(unlocked([...four, makePlaythrough({ platform: 'wii' })])).toContain('five-platforms')
})
