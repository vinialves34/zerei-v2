import { isValidDate, today } from './dates'
import { COMPLETION_LEVELS, PLATFORMS } from './enums'
import type { PlaythroughAttributes } from './types'

export type Errors<T extends string> = Partial<Record<T, string>>

export function validateTitle(title: string): string | undefined {
  if (!title.trim()) return 'Informe o título.'
  if (title.trim().length > 255) return 'O título pode ter no máximo 255 caracteres.'
}

export function validateCoverUrl(url: string): string | undefined {
  if (!url) return

  if (url.length > 2048) return 'O link da capa pode ter no máximo 2048 caracteres.'
  if (!URL.canParse(url) || new URL(url).protocol !== 'https:') {
    return 'O link da capa precisa ser um endereço https válido.'
  }
}

/** O que o formulário tem antes de a plataforma ser escolhida. */
export type PlaythroughDraft = Omit<PlaythroughAttributes, 'platform'> & {
  platform: PlaythroughAttributes['platform'] | ''
}

export function validatePlaythrough(draft: PlaythroughDraft): Errors<keyof PlaythroughAttributes> {
  const errors: Errors<keyof PlaythroughAttributes> = {}

  if (!isValidDate(draft.completedAt)) errors.completedAt = 'Informe uma data válida.'
  else if (draft.completedAt > today()) errors.completedAt = 'A data não pode ser no futuro.'

  if (!Object.hasOwn(PLATFORMS, draft.platform)) errors.platform = 'Escolha a plataforma.'

  if (!Object.hasOwn(COMPLETION_LEVELS, draft.completionLevel)) {
    errors.completionLevel = 'Escolha o nível de conclusão.'
  }

  if (!Number.isInteger(draft.rating) || draft.rating < 1 || draft.rating > 5) {
    errors.rating = 'A nota vai de 1 a 5.'
  }

  return errors
}

export function validateGoal(target: number): string | undefined {
  if (!Number.isInteger(target) || target < 1 || target > 999) {
    return 'A meta precisa ser um número inteiro de 1 a 999.'
  }
}
