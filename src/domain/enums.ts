/** Valores fixos e rótulos. Os valores são os mesmos gravados pela v1. */

export const GAME_STATUSES = {
  backlog: 'Quero zerar',
  playing: 'Jogando',
  paused: 'Pausado',
  completed: 'Zerado',
  dropped: 'Abandonado',
} as const
export type GameStatus = keyof typeof GAME_STATUSES

/** "Zerado" só é definido ao registrar uma zerada, nunca à mão. */
export type EditableStatus = Exclude<GameStatus, 'completed'>
export const EDITABLE_STATUSES: EditableStatus[] = ['backlog', 'playing', 'paused', 'dropped']

export const PLATFORMS = {
  pc: 'PC',
  ps5: 'PlayStation 5',
  ps4: 'PlayStation 4',
  ps3: 'PlayStation 3',
  ps2: 'PlayStation 2',
  ps1: 'PlayStation 1',
  psp: 'PSP',
  'xbox-series': 'Xbox Series X|S',
  'xbox-one': 'Xbox One',
  'xbox-360': 'Xbox 360',
  switch: 'Nintendo Switch',
  'wii-u': 'Wii U',
  wii: 'Wii',
  '3ds': 'Nintendo 3DS',
  ds: 'Nintendo DS',
  n64: 'Nintendo 64',
  snes: 'Super Nintendo',
  other: 'Outro',
} as const
export type Platform = keyof typeof PLATFORMS

export const COMPLETION_LEVELS = {
  story: { label: 'História', points: 50 },
  full: { label: '100%', points: 100 },
  platinum: { label: 'Platina', points: 200 },
} as const
export type CompletionLevel = keyof typeof COMPLETION_LEVELS

export const GAME_SORTS = {
  'title-asc': 'Título (A–Z)',
  'title-desc': 'Título (Z–A)',
} as const
export type GameSort = keyof typeof GAME_SORTS

export const PLAYTHROUGH_SORTS = {
  'date-desc': 'Mais recentes',
  'date-asc': 'Mais antigas',
  'rating-desc': 'Maior nota',
  'rating-asc': 'Menor nota',
} as const
export type PlaythroughSort = keyof typeof PLAYTHROUGH_SORTS

export function keysOf<T extends object>(options: T): (keyof T & string)[] {
  return Object.keys(options) as (keyof T & string)[]
}
