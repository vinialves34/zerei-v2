import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { GET } from '../../api/rawg-search'

const token = (payload: object) =>
  `x.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.x`

const search = (q = 'GTA', authorization = `Bearer ${token({ email: 'ana@exemplo.com' })}`) =>
  GET(
    new Request(`http://localhost/api/rawg-search?q=${encodeURIComponent(q)}`, {
      headers: { authorization },
    }),
  )

const RAWG_RESPONSE = {
  results: [
    {
      id: 3498,
      name: 'Grand Theft Auto V',
      released: '2013-09-17',
      background_image: 'https://media.rawg.io/gta5.jpg',
      rating: 4,
    },
    { id: 1, name: 'Sem imagem', released: null, background_image: null },
    { name: 'Resultado inválido' },
  ],
}

const fetchMock = vi.fn<(url: string | URL, init?: RequestInit) => Promise<Response>>()
const respond = ({ firestore = 200, rawg = 200 } = {}) =>
  fetchMock.mockImplementation(async (url) =>
    String(url).includes('api.rawg.io')
      ? Response.json(RAWG_RESPONSE, { status: rawg })
      : Response.json({}, { status: firestore }),
  )
const calledRawg = () => fetchMock.mock.calls.some(([url]) => String(url).includes('api.rawg.io'))

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  vi.stubEnv('RAWG_API_KEY', 'chave-secreta')
  vi.stubEnv('VITE_FIREBASE_PROJECT_ID', 'zerei')
  vi.stubEnv('FIRESTORE_EMULATOR_HOST', '')
  vi.spyOn(console, 'error').mockImplementation(() => {})
  respond()
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  fetchMock.mockReset()
})

test('devolve os resultados normalizados, sem os inválidos', async () => {
  const response = await search()

  expect(response.status).toBe(200)
  expect(await response.json()).toEqual([
    {
      id: 3498,
      name: 'Grand Theft Auto V',
      released: '2013-09-17',
      coverUrl: 'https://media.rawg.io/gta5.jpg',
    },
    { id: 1, name: 'Sem imagem', released: null, coverUrl: null },
  ])
})

test('confere a liberação com o token do usuário antes de chamar a RAWG', async () => {
  await search()
  const [url, init] = fetchMock.mock.calls[0]!

  expect(String(url)).toBe(
    'https://firestore.googleapis.com/v1/projects/zerei/databases/(default)/documents/allowedEmails/ana%40exemplo.com',
  )
  expect(new Headers(init?.headers).get('authorization')).toMatch(/^Bearer x\./)
})

test.each([
  ['sem token', ''],
  ['com token ilegível', 'Bearer abc'],
  ['com token sem e-mail', `Bearer ${token({})}`],
])('recusa %s sem consultar nada', async (_, authorization) => {
  expect((await search('GTA', authorization)).status).toBe(403)
  expect(fetchMock).not.toHaveBeenCalled()
})

test.each([401, 403, 404])('recusa quando o Firestore responde %i', async (firestore) => {
  respond({ firestore })

  expect((await search()).status).toBe(403)
  expect(calledRawg()).toBe(false)
})

test('o e-mail do token não escapa do caminho consultado', async () => {
  await search('GTA', `Bearer ${token({ email: '../users/ana' })}`)

  expect(String(fetchMock.mock.calls[0]![0])).toContain('/allowedEmails/..%2Fusers%2Fana')
})

test('falha da RAWG vira 502, sem vazar a chave', async () => {
  respond({ rawg: 500 })
  const response = await search()

  expect(response.status).toBe(502)
  expect(await response.text()).not.toContain('chave-secreta')
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain('chave-secreta')
})

test('sem a chave configurada responde 503', async () => {
  vi.stubEnv('RAWG_API_KEY', '')

  expect((await search()).status).toBe(503)
  expect(calledRawg()).toBe(false)
})

test.each([
  ['vazia', ''],
  ['curta', 'a'],
  ['longa', 'a'.repeat(101)],
])('recusa a busca %s', async (_, q) => {
  expect((await search(q)).status).toBe(400)
})
