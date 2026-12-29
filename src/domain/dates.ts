const TIME_ZONE = 'America/Sao_Paulo'

export const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const

/** Data de hoje como AAAA-MM-DD, no fuso do Brasil. */
export function today(now = new Date()): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: TIME_ZONE }).format(now)
}

export function yearOf(date: string): number {
  return Number(date.slice(0, 4))
}

/** Mês de 1 a 12. */
export function monthOf(date: string): number {
  return Number(date.slice(5, 7))
}

export function dayNumber(date: string): number {
  return Date.parse(`${date}T00:00:00Z`) / 86_400_000
}

export function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false

  const parsed = new Date(`${date}T00:00:00Z`)

  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date)
}

export function formatDate(date: string): string {
  return date.split('-').reverse().join('/')
}

export function formatDayMonth(date: string): string {
  return formatDate(date).slice(0, 5)
}
