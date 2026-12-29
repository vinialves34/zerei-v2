import { yearOf } from './dates'
import { COMPLETION_LEVELS } from './enums'
import { compareChronologically } from './playthroughs'
import type { Goals, Playthrough } from './types'

/** Escala da curva: o nível N começa em POINTS_STEP × N × (N − 1) pontos. */
const POINTS_STEP = 50

/** Pontos extras por ano com a meta batida. */
export const GOAL_BONUS = 300

export interface LevelProgress {
  points: number
  level: number
  title: string
  pointsIntoLevel: number
  pointsForNextLevel: number
  remaining: number
  percent: number
}

export function pointsForLevel(level: number): number {
  return POINTS_STEP * level * (level - 1)
}

/** Todos começam no nível 1. */
export function levelForPoints(points: number): number {
  let level = 1

  while (pointsForLevel(level + 1) <= points) level++

  return level
}

export function levelTitle(level: number): string {
  if (level >= 20) return 'Lenda'
  if (level >= 10) return 'Veterano'
  if (level >= 5) return 'Jogador'

  return 'Novato'
}

/**
 * Pontos calculados a partir das zeradas e das metas batidas, no total ou em um ano. Só a
 * primeira zerada de cada jogo vale os pontos cheios; as rejogadas valem metade.
 */
export function totalPoints(playthroughs: Playthrough[], goals: Goals, year?: number): number {
  const replayed = new Set<string>()
  const completedByYear = new Map<number, number>()
  let points = 0

  for (const playthrough of playthroughs.toSorted(compareChronologically)) {
    const completedYear = yearOf(playthrough.completedAt)
    const full = COMPLETION_LEVELS[playthrough.completionLevel].points

    if (year === undefined || completedYear === year) {
      points += replayed.has(playthrough.gameId) ? Math.floor(full / 2) : full
    }

    replayed.add(playthrough.gameId)
    completedByYear.set(completedYear, (completedByYear.get(completedYear) ?? 0) + 1)
  }

  for (const [goalYear, target] of Object.entries(goals)) {
    const counts = year === undefined || Number(goalYear) === year

    if (counts && (completedByYear.get(Number(goalYear)) ?? 0) >= target) points += GOAL_BONUS
  }

  return points
}

export function levelProgress(points: number): LevelProgress {
  const level = levelForPoints(points)
  const pointsIntoLevel = points - pointsForLevel(level)
  const pointsForNextLevel = pointsForLevel(level + 1) - pointsForLevel(level)

  return {
    points,
    level,
    title: levelTitle(level),
    pointsIntoLevel,
    pointsForNextLevel,
    remaining: pointsForNextLevel - pointsIntoLevel,
    percent: Math.floor((pointsIntoLevel * 100) / pointsForNextLevel),
  }
}

/**
 * Se a subida de nível deve ser anunciada. Sem um último nível visto não há anúncio, para
 * ninguém ser avisado do progresso anterior ao primeiro acesso.
 */
export function shouldAnnounceLevel(lastSeen: number | null, current: number): boolean {
  return lastSeen !== null && current > lastSeen
}
