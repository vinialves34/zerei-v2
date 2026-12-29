export const PER_PAGE = 10

/** Uma página fora do intervalo cai na mais próxima. */
export function paginate<T>(items: T[], page: number) {
  const lastPage = Math.max(1, Math.ceil(items.length / PER_PAGE))
  const current = Math.min(Math.max(1, Math.trunc(page) || 1), lastPage)

  return { items: items.slice((current - 1) * PER_PAGE, current * PER_PAGE), current, lastPage }
}
