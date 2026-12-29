import { describe, expect, test } from 'vitest'
import { formatDate, isValidDate, today } from '../dates'
import { listGames, resolveGame } from '../games'
import { listPlaythroughs } from '../playthroughs'
import { validateCoverUrl, validateGoal, validatePlaythrough, validateTitle } from '../validation'
import { makeGame, makePlaythrough } from './factories'

const COVER = { rawgId: 7, coverUrl: 'https://media.rawg.io/hades.jpg' }
const NO_COVER = { rawgId: null, coverUrl: null }

describe('jogo de uma nova zerada', () => {
  test('é novo quando não há um igual', () => {
    expect(resolveGame([makeGame()], 'Hades', COVER)).toEqual({ game: null, cover: COVER })
  })

  test('reaproveita o de mesmo título, sem diferenciar maiúsculas e espaços', () => {
    const game = makeGame({ title: 'Hollow Knight' })

    expect(resolveGame([game], ' hollow knight ', NO_COVER)).toEqual({ game, cover: null })
  })

  test('reaproveita o de mesmo id da RAWG, mesmo com outro título', () => {
    const game = makeGame({ title: 'Hades', ...COVER })

    expect(resolveGame([game], 'Hades (2020)', COVER).game).toBe(game)
  })

  test('preenche a capa que falta, mas não troca a que existe', () => {
    const bare = makeGame({ title: 'Hades' })
    const manual = makeGame({ title: 'Hades', coverUrl: 'https://exemplo.com/manual.png' })

    expect(resolveGame([bare], 'Hades', COVER).cover).toEqual(COVER)
    expect(resolveGame([manual], 'Hades', COVER).cover).toBeNull()
  })
})

describe('listagens', () => {
  const titles = (items: { title: string }[]) => items.map((item) => item.title)

  test('jogos: status, busca literal e ordem', () => {
    const games = [
      makeGame({ title: 'Zelda' }),
      makeGame({ title: '100% Orange Juice', status: 'backlog' }),
      makeGame({ title: 'Ázera', status: 'backlog' }),
    ]

    expect(titles(listGames(games))).toEqual(['100% Orange Juice', 'Ázera', 'Zelda'])
    expect(titles(listGames(games, { sort: 'title-desc' }))[0]).toBe('Zelda')
    expect(titles(listGames(games, { status: 'completed' }))).toEqual(['Zelda'])
    expect(titles(listGames(games, { search: '%' }))).toEqual(['100% Orange Juice'])
    expect(titles(listGames(games, { search: '_' }))).toEqual([])
  })

  const make = (title: string, completedAt: string, rating = 3) =>
    makePlaythrough({ game: makeGame({ title }), completedAt, rating })
  const gameTitles = (items: { game: { title: string } }[]) => items.map((item) => item.game.title)

  test('zeradas: ano inteiro combinado com a busca', () => {
    const playthroughs = [
      make('Zelda A', '2024-12-31'),
      make('Zelda B', '2025-01-01'),
      make('Zelda C', '2025-12-31'),
      make('Celeste', '2025-06-01'),
    ]

    expect(gameTitles(listPlaythroughs(playthroughs, { year: 2025, search: 'zelda' }))).toEqual([
      'Zelda C',
      'Zelda B',
    ])
  })

  test('zeradas: por data e por nota, com a mais nova desempatando', () => {
    const playthroughs = [
      make('A', '2026-01-10', 5),
      make('B', '2026-03-10', 5),
      make('C', '2026-02-10', 2),
    ]

    expect(gameTitles(listPlaythroughs(playthroughs))).toEqual(['B', 'C', 'A'])
    expect(gameTitles(listPlaythroughs(playthroughs, { sort: 'date-asc' }))).toEqual([
      'A',
      'C',
      'B',
    ])
    expect(gameTitles(listPlaythroughs(playthroughs, { sort: 'rating-desc' }))).toEqual([
      'B',
      'A',
      'C',
    ])
    expect(gameTitles(listPlaythroughs(playthroughs, { sort: 'rating-asc' }))).toEqual([
      'C',
      'B',
      'A',
    ])
  })
})

describe('datas', () => {
  test('hoje segue o fuso do Brasil, não o UTC', () => {
    expect(today(new Date('2027-01-01T02:00:00Z'))).toBe('2026-12-31')
    expect(today(new Date('2027-01-01T03:00:00Z'))).toBe('2027-01-01')
  })

  test('valida e formata', () => {
    expect(isValidDate('2026-02-28')).toBe(true)
    expect(isValidDate('2026-02-30')).toBe(false)
    expect(isValidDate('')).toBe(false)
    expect(formatDate('2026-03-05')).toBe('05/03/2026')
  })
})

describe('validação', () => {
  const valid = {
    completedAt: '2026-03-15',
    platform: 'switch',
    rating: 5,
    completionLevel: 'full',
  } as const

  test('aceita uma zerada correta', () => {
    expect(validatePlaythrough(valid)).toEqual({})
    expect(validatePlaythrough({ ...valid, completedAt: today() })).toEqual({})
  })

  test('recusa data futura, nota fora da faixa e plataforma vazia', () => {
    expect(Object.keys(validatePlaythrough({ ...valid, completedAt: '2999-01-01' }))).toEqual([
      'completedAt',
    ])
    expect(Object.keys(validatePlaythrough({ ...valid, rating: 6 }))).toEqual(['rating'])
    expect(Object.keys(validatePlaythrough({ ...valid, platform: '' }))).toEqual(['platform'])
  })

  test('capa só por https', () => {
    expect(validateCoverUrl('')).toBeUndefined()
    expect(validateCoverUrl('https://exemplo.com/a.png')).toBeUndefined()
    expect(validateCoverUrl('http://exemplo.com/a.png')).toBeDefined()
    expect(validateCoverUrl('javascript:alert(1)')).toBeDefined()
  })

  test('título e meta', () => {
    expect(validateTitle('  ')).toBeDefined()
    expect(validateTitle('a'.repeat(256))).toBeDefined()
    expect(validateTitle('Hades')).toBeUndefined()
    expect(validateGoal(0)).toBeDefined()
    expect(validateGoal(1.5)).toBeDefined()
    expect(validateGoal(999)).toBeUndefined()
  })
})
