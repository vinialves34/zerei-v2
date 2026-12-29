import type { CompletionLevel, GameStatus, Platform } from './enums'

export interface Cover {
  rawgId: number | null
  coverUrl: string | null
}

export interface Game extends Cover {
  id: string
  title: string
  status: GameStatus
  /** Milissegundos desde a época; desempata a ordenação. */
  createdAt: number
}

export interface PlaythroughAttributes {
  /** Data de conclusão, AAAA-MM-DD. */
  completedAt: string
  platform: Platform
  rating: number
  completionLevel: CompletionLevel
}

export interface Playthrough extends PlaythroughAttributes {
  id: string
  gameId: string
  createdAt: number
}

/** Meta de zeradas por ano. */
export type Goals = Record<number, number>
