import type { RawgResult } from '../src/domain/rawg.ts'

/**
 * Busca jogos na RAWG sem expor a chave ao navegador. Só atende quem está na lista de
 * liberados: consulta allowedEmails com o token do próprio usuário, e é o Firestore quem
 * valida o token e a permissão. Por isso não há chave de administrador aqui.
 */
export async function GET(request: Request): Promise<Response> {
  const query = (new URL(request.url, 'http://localhost').searchParams.get('q') ?? '').trim()

  if (query.length < 2 || query.length > 100) return fail(400, 'Busca inválida.')

  try {
    if (!(await isAllowed(request.headers.get('authorization')))) {
      return fail(403, 'Acesso não liberado.')
    }

    if (!process.env.RAWG_API_KEY) return fail(503, 'Busca da RAWG não configurada.')

    return Response.json(await search(query.toLowerCase(), process.env.RAWG_API_KEY), {
      headers: { 'Cache-Control': 'private, max-age=86400' },
    })
  } catch (error) {
    // Só a mensagem: a URL da RAWG carrega a chave.
    console.error('Busca da RAWG falhou:', error instanceof Error ? error.message : 'erro')

    return fail(502, 'Busca da RAWG indisponível.')
  }
}

async function isAllowed(authorization: string | null): Promise<boolean> {
  const token = authorization?.match(/^Bearer (\S+)$/)?.[1]
  const email = token && emailOf(token)

  if (!email) return false

  const emulator = process.env.FIRESTORE_EMULATOR_HOST
  const host = emulator ? `http://${emulator}` : 'https://firestore.googleapis.com'
  const project = process.env.VITE_FIREBASE_PROJECT_ID
  const response = await fetch(
    `${host}/v1/projects/${project}/databases/(default)/documents/allowedEmails/${encodeURIComponent(email)}`,
    { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(5000) },
  )

  if (response.status >= 500) throw new Error(`Firestore respondeu ${response.status}`)

  return response.ok
}

/** Lê o e-mail sem validar a assinatura: um token forjado é recusado pelo Firestore. */
function emailOf(token: string): string | null {
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1] ?? '', 'base64url').toString())

    return typeof payload.email === 'string' && payload.email ? payload.email : null
  } catch {
    return null
  }
}

async function search(term: string, key: string): Promise<RawgResult[]> {
  const url = new URL('https://api.rawg.io/api/games')
  url.search = new URLSearchParams({ key, search: term, page_size: '6' }).toString()

  const response = await fetch(url, { signal: AbortSignal.timeout(5000) })

  if (!response.ok) throw new Error(`RAWG respondeu ${response.status}`)

  const { results } = (await response.json()) as { results?: Record<string, unknown>[] }

  return (results ?? [])
    .filter((game) => typeof game.id === 'number' && typeof game.name === 'string')
    .map((game) => ({
      id: game.id as number,
      name: game.name as string,
      released: (game.released as string | null) ?? null,
      coverUrl: (game.background_image as string | null) ?? null,
    }))
}

function fail(status: number, message: string): Response {
  return Response.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } })
}
