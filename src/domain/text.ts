export function countLabel(count: number): string {
  return `${count} ${count === 1 ? 'zerada' : 'zeradas'}`
}

export function formatNumber(value: number): string {
  return value.toLocaleString('pt-BR')
}
