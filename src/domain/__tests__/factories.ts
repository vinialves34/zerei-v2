import type { PlaythroughWithGame } from '../playthroughs'
import type { Game } from '../types'

let sequence = 0

export function makeGame(attributes: Partial<Game> = {}): Game {
  sequence++

  return {
    id: `g${String(sequence).padStart(4, '0')}`,
    title: `Jogo ${sequence}`,
    status: 'completed',
    rawgId: null,
    coverUrl: null,
    createdAt: sequence,
    ...attributes,
  }
}

/** Por padrão, cada zerada é de um jogo diferente. */
export function makePlaythrough(
  attributes: Partial<PlaythroughWithGame> = {},
): PlaythroughWithGame {
  sequence++
  const game = attributes.game ?? makeGame()

  return {
    id: `p${String(sequence).padStart(4, '0')}`,
    completedAt: '2026-03-15',
    platform: 'pc',
    rating: 4,
    completionLevel: 'story',
    createdAt: sequence,
    ...attributes,
    game,
    gameId: game.id,
  }
}
