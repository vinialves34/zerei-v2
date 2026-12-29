import { collection, getDocs } from 'firebase/firestore'
import { describe, expect, test } from 'vitest'
import {
  createGame,
  deleteGame,
  listenToLibrary,
  registerPlaythrough,
  removePlaythrough,
  rememberLevel,
  setGoal,
  updateGame,
  updatePlaythrough,
} from '@/data/library'
import type { Cover, Game, Goals, Playthrough } from '@/domain/types'
import { ATTRIBUTES, COVER, NO_COVER, OWNER, useEmulator } from './emulator'

const { as } = useEmulator('demo-zerei-library')

async function load(uid = OWNER) {
  const db = as(uid)
  const games = await getDocs(collection(db, `users/${uid}/games`))
  const playthroughs = await getDocs(collection(db, `users/${uid}/playthroughs`))

  return {
    games: games.docs.map((game) => ({ id: game.id, ...game.data() }) as Game),
    playthroughs: playthroughs.docs.map((item) => ({ id: item.id, ...item.data() }) as Playthrough),
  }
}

describe('operações', () => {
  const register = async (title: string, cover: Cover = NO_COVER) =>
    registerPlaythrough(as(OWNER), OWNER, (await load()).games, title, cover, ATTRIBUTES)

  test('registrar cria o jogo já zerado, com a capa', async () => {
    await register(' Hades ', COVER)
    const { games, playthroughs } = await load()

    expect(games).toMatchObject([{ title: 'Hades', status: 'completed', ...COVER }])
    expect(playthroughs).toMatchObject([{ ...ATTRIBUTES, gameId: games[0]!.id }])
  })

  test('registrar de novo reaproveita o jogo e preenche a capa que falta', async () => {
    await createGame(as(OWNER), OWNER, { title: 'Hades', status: 'paused', ...NO_COVER })
    await register('hades')
    await register('Hades', COVER)
    const { games, playthroughs } = await load()

    expect(games).toMatchObject([{ title: 'Hades', status: 'completed', ...COVER }])
    expect(playthroughs).toHaveLength(2)
  })

  test('só ao remover a última zerada o jogo volta ao backlog', async () => {
    await register('Hades')
    await register('Hades')
    let { games, playthroughs } = await load()

    await removePlaythrough(as(OWNER), OWNER, playthroughs[0]!, games[0]!, playthroughs)
    ;({ games, playthroughs } = await load())
    expect(games[0]!.status).toBe('completed')

    await removePlaythrough(as(OWNER), OWNER, playthroughs[0]!, games[0]!, playthroughs)
    ;({ games, playthroughs } = await load())
    expect(games[0]!.status).toBe('backlog')
    expect(playthroughs).toHaveLength(0)
  })

  test('remover a zerada de um jogo em andamento não muda o status', async () => {
    await register('Hades')
    let { games, playthroughs } = await load()
    await updateGame(as(OWNER), OWNER, games[0]!.id, {
      title: 'Hades',
      status: 'playing',
      ...NO_COVER,
    })
    ;({ games, playthroughs } = await load())
    await removePlaythrough(as(OWNER), OWNER, playthroughs[0]!, games[0]!, playthroughs)

    expect((await load()).games[0]!.status).toBe('playing')
  })

  test('editar mantém o status quando ele não é informado e limpa o id da RAWG sem capa', async () => {
    await register('Hades', COVER)
    const { games, playthroughs } = await load()
    await updateGame(as(OWNER), OWNER, games[0]!.id, {
      title: 'Hades II',
      rawgId: 7,
      coverUrl: null,
    })
    await updatePlaythrough(as(OWNER), OWNER, playthroughs[0]!.id, { ...ATTRIBUTES, rating: 2 })
    const updated = await load()

    expect(updated.games).toMatchObject([{ title: 'Hades II', status: 'completed', ...NO_COVER }])
    expect(updated.playthroughs).toMatchObject([{ rating: 2, gameId: games[0]!.id }])
  })

  test('remover o jogo apaga as zeradas dele e só as dele', async () => {
    await register('Hades')
    await register('Hades')
    await register('Celeste')
    const { games, playthroughs } = await load()
    await deleteGame(
      as(OWNER),
      OWNER,
      games.find((game) => game.title === 'Hades')!.id,
      playthroughs,
    )
    const remaining = await load()

    expect(remaining.games.map((game) => game.title)).toEqual(['Celeste'])
    expect(remaining.playthroughs).toHaveLength(1)
  })

  test('a escuta entrega tudo no formato do domínio', async () => {
    await register('Hades')
    await setGoal(as(OWNER), OWNER, 2026, 10)
    await rememberLevel(as(OWNER), OWNER, 2)

    let stop = () => {}
    const received = await new Promise<Record<string, unknown>>((resolve, reject) => {
      const data: Record<string, unknown> = {}
      const collect = (name: string) => (value: unknown) => {
        data[name] = value
        if (Object.keys(data).length === 4) resolve(data)
      }
      stop = listenToLibrary(as(OWNER), OWNER, {
        games: collect('games'),
        playthroughs: collect('playthroughs'),
        goals: collect('goals') as (goals: Goals) => void,
        lastSeenLevel: collect('lastSeenLevel'),
        error: reject,
      })
    })

    stop()

    expect(received).toMatchObject({
      games: [{ title: 'Hades', createdAt: expect.any(Number) }],
      playthroughs: [{ completedAt: '2026-03-15', createdAt: expect.any(Number) }],
      goals: { 2026: 10 },
      lastSeenLevel: 2,
    })
  })
})
