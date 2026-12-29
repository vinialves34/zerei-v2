import type { RawgResult } from '@/domain/rawg'
import { auth } from './firebase'

export async function searchRawg(query: string, signal: AbortSignal): Promise<RawgResult[]> {
  const token = await auth.currentUser?.getIdToken()
  const response = await fetch(`/api/rawg-search?q=${encodeURIComponent(query)}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  })

  if (!response.ok) throw new Error(`Busca da RAWG respondeu ${response.status}`)

  return response.json()
}
