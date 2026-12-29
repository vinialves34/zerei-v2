import { yearOf } from './dates'
import type { PlaythroughSort } from './enums'
import { matchesTitle } from './games'
import type { Game, Playthrough } from './types'

/** Uma zerada junto do seu jogo, como as telas precisam. */
export interface PlaythroughWithGame extends Playthrough {
  game: Game
}

/** Mais antigas primeiro; no mesmo dia, na ordem em que foram registradas. */
export function compareChronologically(a: Playthrough, b: Playthrough): number {
  return (
    a.completedAt.localeCompare(b.completedAt) ||
    a.createdAt - b.createdAt ||
    a.id.localeCompare(b.id)
  )
}

const COMPARATORS: Record<PlaythroughSort, (a: Playthrough, b: Playthrough) => number> = {
  'date-desc': (a, b) => compareChronologically(b, a),
  'date-asc': compareChronologically,
  'rating-desc': (a, b) => b.rating - a.rating || compareChronologically(b, a),
  'rating-asc': (a, b) => a.rating - b.rating || compareChronologically(b, a),
}

export function listPlaythroughs(
  playthroughs: PlaythroughWithGame[],
  filters: { year?: number | null; search?: string; sort?: PlaythroughSort } = {},
): PlaythroughWithGame[] {
  const { year, search = '', sort = 'date-desc' } = filters

  return playthroughs
    .filter((playthrough) => !year || yearOf(playthrough.completedAt) === year)
    .filter((playthrough) => matchesTitle(playthrough.game, search))
    .sort(COMPARATORS[sort])
}
