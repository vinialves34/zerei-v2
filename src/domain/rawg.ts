/** Um jogo encontrado na RAWG, como a função em api/ devolve. */
export interface RawgResult {
  id: number
  name: string
  released: string | null
  coverUrl: string | null
}
