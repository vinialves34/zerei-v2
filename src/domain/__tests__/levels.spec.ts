import { describe, expect, test } from 'vitest'
import {
  GOAL_BONUS,
  levelForPoints,
  levelProgress,
  levelTitle,
  pointsForLevel,
  shouldAnnounceLevel,
  totalPoints,
} from '../levels'
import { makeGame, makePlaythrough } from './factories'

describe('curva de níveis', () => {
  test.each([
    [1, 0],
    [2, 100],
    [5, 1000],
    [10, 4500],
    [20, 19000],
  ])('o nível %i começa em %i pontos', (level, points) => {
    expect(pointsForLevel(level)).toBe(points)
  })

  test.each([
    [0, 1],
    [99, 1],
    [100, 2],
    [299, 2],
    [300, 3],
    [999, 4],
    [1000, 5],
    [4499, 9],
    [4500, 10],
    [19000, 20],
    [1_000_000, 141],
  ])('%i pontos dão o nível %i', (points, level) => {
    expect(levelForPoints(points)).toBe(level)
  })

  test.each([
    [1, 'Novato'],
    [4, 'Novato'],
    [5, 'Jogador'],
    [9, 'Jogador'],
    [10, 'Veterano'],
    [19, 'Veterano'],
    [20, 'Lenda'],
    [60, 'Lenda'],
  ])('o nível %i tem o título %s', (level, title) => {
    expect(levelTitle(level)).toBe(title)
  })
})

describe('pontos', () => {
  test('somam as zeradas pelo nível de conclusão', () => {
    const playthroughs = (['story', 'full', 'full', 'platinum'] as const).map((completionLevel) =>
      makePlaythrough({ completionLevel }),
    )

    expect(totalPoints(playthroughs, {})).toBe(450)
    expect(totalPoints([], {})).toBe(0)
  })

  test('de um ano incluem o primeiro e o último dia e deixam os outros de fora', () => {
    const playthroughs = [
      makePlaythrough({ completedAt: '2026-01-01', completionLevel: 'story' }),
      makePlaythrough({ completedAt: '2026-12-31', completionLevel: 'full' }),
      makePlaythrough({ completedAt: '2025-12-31', completionLevel: 'platinum' }),
    ]

    expect(totalPoints(playthroughs, {}, 2026)).toBe(150)
    expect(totalPoints(playthroughs, {})).toBe(350)
  })

  test('rejogadas valem metade, mesmo quando a primeira zerada é de outro ano', () => {
    const game = makeGame()
    const playthroughs = [
      makePlaythrough({ game, completedAt: '2025-03-01', completionLevel: 'platinum' }),
      makePlaythrough({ game, completedAt: '2026-03-01', completionLevel: 'full' }),
      makePlaythrough({ game, completedAt: '2026-04-01', completionLevel: 'story' }),
    ]

    expect(totalPoints(playthroughs, {})).toBe(200 + 50 + 25)
    expect(totalPoints(playthroughs, {}, 2026)).toBe(75)
  })

  test('a zerada mais antiga é a que vale os pontos cheios, em qualquer ordem de cadastro', () => {
    const game = makeGame()
    const later = makePlaythrough({ game, completedAt: '2026-05-01', completionLevel: 'platinum' })
    const earlier = makePlaythrough({ game, completedAt: '2026-01-01', completionLevel: 'story' })

    expect(totalPoints([later, earlier], {})).toBe(50 + 100)
    expect(totalPoints([later], {})).toBe(200)
  })

  test('no mesmo dia, vale cheio a que foi registrada primeiro', () => {
    const game = makeGame()
    const first = makePlaythrough({ game, createdAt: 1, completionLevel: 'story' })
    const second = makePlaythrough({ game, createdAt: 2, completionLevel: 'platinum' })

    expect(totalPoints([second, first], {})).toBe(50 + 100)
  })

  test('bater a meta dá o bônus ao ano dela', () => {
    const playthroughs = [
      makePlaythrough({ completedAt: '2026-01-10' }),
      makePlaythrough({ completedAt: '2026-02-10' }),
      makePlaythrough({ completedAt: '2025-02-10' }),
    ]
    const goals = { 2026: 2, 2025: 5 }

    expect(totalPoints(playthroughs, goals, 2026)).toBe(100 + GOAL_BONUS)
    expect(totalPoints(playthroughs, goals, 2025)).toBe(50)
    expect(totalPoints(playthroughs, goals)).toBe(150 + GOAL_BONUS)
    expect(totalPoints(playthroughs, {})).toBe(150)
  })
})

describe('progresso', () => {
  test('começa no nível 1', () => {
    expect(levelProgress(0)).toEqual({
      points: 0,
      level: 1,
      title: 'Novato',
      pointsIntoLevel: 0,
      pointsForNextLevel: 100,
      remaining: 100,
      percent: 0,
    })
  })

  test('mostra a posição dentro do nível atual', () => {
    expect(levelProgress(350)).toEqual({
      points: 350,
      level: 3,
      title: 'Novato',
      pointsIntoLevel: 50,
      pointsForNextLevel: 300,
      remaining: 250,
      percent: 16,
    })
  })
})

test('só anuncia a subida de nível para quem já tinha um nível visto', () => {
  expect(shouldAnnounceLevel(null, 3)).toBe(false)
  expect(shouldAnnounceLevel(2, 4)).toBe(true)
  expect(shouldAnnounceLevel(4, 4)).toBe(false)
  expect(shouldAnnounceLevel(5, 3)).toBe(false)
})
