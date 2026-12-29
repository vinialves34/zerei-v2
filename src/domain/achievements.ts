import { dayNumber, yearOf } from './dates'
import type { Playthrough } from './types'

export interface Achievement {
  id: string
  label: string
  description: string
  icon: 'trophy' | 'calendar' | 'zap' | 'gamepad'
  unlocked: boolean
}

/** Conquistas calculadas a partir das zeradas: editar ou remover uma pode bloqueá-las de novo. */
export function achievements(playthroughs: Playthrough[]): Achievement[] {
  return [
    {
      id: 'first-platinum',
      label: 'Primeira platina',
      description: 'Zere um jogo com a platina.',
      icon: 'trophy',
      unlocked: playthroughs.some((playthrough) => playthrough.completionLevel === 'platinum'),
    },
    {
      id: 'ten-in-a-year',
      label: '10 zeradas no ano',
      description: 'Zere 10 jogos dentro do mesmo ano.',
      icon: 'calendar',
      unlocked: hasCompletionsInAYear(playthroughs, 10),
    },
    {
      id: 'three-in-a-week',
      label: '3 zeradas em uma semana',
      description: 'Zere 3 jogos em até 7 dias seguidos.',
      icon: 'zap',
      unlocked: hasCompletionsInAWeek(playthroughs, 3),
    },
    {
      id: 'five-platforms',
      label: '5 plataformas diferentes',
      description: 'Zere jogos em 5 plataformas diferentes.',
      icon: 'gamepad',
      unlocked: new Set(playthroughs.map((playthrough) => playthrough.platform)).size >= 5,
    },
  ]
}

function hasCompletionsInAYear(playthroughs: Playthrough[], count: number): boolean {
  const years = Map.groupBy(playthroughs, (playthrough) => yearOf(playthrough.completedAt))

  return [...years.values()].some((completed) => completed.length >= count)
}

/** Se alguma janela de sete dias seguidos tem a quantidade de zeradas. */
function hasCompletionsInAWeek(playthroughs: Playthrough[], count: number): boolean {
  const days = playthroughs
    .map((playthrough) => dayNumber(playthrough.completedAt))
    .sort((a, b) => a - b)

  return days.some((day, index) => {
    const last = days[index + count - 1]

    return last !== undefined && last - day <= 6
  })
}
