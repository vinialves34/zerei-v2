import { monthOf, yearOf } from './dates'
import { compareChronologically } from './playthroughs'
import type { Playthrough } from './types'

/** Zeradas por ano, do mais novo para o mais antigo. */
export function completionsByYear(playthroughs: Playthrough[]): { year: number; count: number }[] {
  const byYear = Map.groupBy(playthroughs, (playthrough) => yearOf(playthrough.completedAt))

  return [...byYear]
    .map(([year, completed]) => ({ year, count: completed.length }))
    .sort((a, b) => b.year - a.year)
}

/** Zeradas do ano em doze grupos, um por mês, das mais antigas para as mais novas. */
export function timeline<T extends Playthrough>(playthroughs: T[], year: number): T[][] {
  const months: T[][] = Array.from({ length: 12 }, () => [])

  for (const playthrough of playthroughs.toSorted(compareChronologically)) {
    if (yearOf(playthrough.completedAt) === year) {
      months[monthOf(playthrough.completedAt) - 1]?.push(playthrough)
    }
  }

  return months
}
