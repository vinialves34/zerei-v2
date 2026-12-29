import type { GameSort, GameStatus } from './enums'
import type { Cover, Game } from './types'

export function normalizeTitle(title: string): string {
  return title.trim().toLocaleLowerCase('pt-BR')
}

export function matchesTitle(game: Game, search: string): boolean {
  return normalizeTitle(game.title).includes(normalizeTitle(search))
}

export function findByTitle(games: Game[], title: string): Game | undefined {
  return games.find((game) => normalizeTitle(game.title) === normalizeTitle(title))
}

export function listGames(
  games: Game[],
  filters: { status?: GameStatus | null; search?: string; sort?: GameSort } = {},
): Game[] {
  const { status, search = '', sort = 'title-asc' } = filters
  const direction = sort === 'title-desc' ? -1 : 1

  return games
    .filter((game) => !status || game.status === status)
    .filter((game) => matchesTitle(game, search))
    .sort((a, b) => direction * a.title.localeCompare(b.title, 'pt-BR') || a.id.localeCompare(b.id))
}

/**
 * O jogo que uma nova zerada deve usar. Um id da RAWG já cadastrado vence o título, para não
 * duplicar o jogo; a capa só preenche um jogo que ainda não tem nenhuma.
 */
export function resolveGame(
  games: Game[],
  title: string,
  cover: Cover,
): { game: Game | null; cover: Cover | null } {
  const chosen = cover.coverUrl ? cover : null
  const sameRawgId = chosen?.rawgId
    ? games.find((game) => game.rawgId === chosen.rawgId)
    : undefined
  const game = sameRawgId ?? findByTitle(games, title) ?? null

  return { game, cover: game?.coverUrl ? null : chosen }
}
