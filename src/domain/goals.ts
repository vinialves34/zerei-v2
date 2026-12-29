export interface GoalProgress {
  target: number
  completed: number
  remaining: number
  percent: number
  reached: boolean
}

/** Progresso da meta, ou null quando o ano não tem meta. */
export function goalProgress(target: number | undefined, completed: number): GoalProgress | null {
  if (target === undefined) return null

  return {
    target,
    completed,
    remaining: Math.max(0, target - completed),
    percent: Math.min(100, Math.floor((completed * 100) / target)),
    reached: completed >= target,
  }
}
