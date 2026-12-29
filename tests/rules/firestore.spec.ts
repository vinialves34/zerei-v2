import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing'
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import { describe, expect, test } from 'vitest'
import { createGame, rememberLevel, removeGoal, setGoal } from '@/data/library'
import { COMPLETION_LEVELS, GAME_STATUSES, keysOf, PLATFORMS } from '@/domain/enums'
import { ATTRIBUTES, NO_COVER, OWNER, useEmulator } from './emulator'

const { as, anonymous } = useEmulator('demo-zerei-rules')

const gameData = (attributes: object = {}) => ({
  title: 'Hades',
  status: 'backlog',
  ...NO_COVER,
  createdAt: serverTimestamp(),
  ...attributes,
})

describe('acesso', () => {
  test('o dono liberado lê e grava os próprios dados', async () => {
    await assertSucceeds(
      createGame(as(OWNER), OWNER, { title: 'Hades', status: 'backlog', ...NO_COVER }),
    )
    await assertSucceeds(getDocs(collection(as(OWNER), 'users/ana/games')))
  })

  test.each([
    ['anônimo', () => anonymous()],
    ['outro usuário liberado', () => as('bia')],
    ['conta fora da lista', () => as('ana', { email: 'intruso@exemplo.com' })],
    ['e-mail não verificado', () => as('ana', { email_verified: false })],
  ])('%s não lê nem grava', async (_, client) => {
    await createGame(as(OWNER), OWNER, { title: 'Hades', status: 'backlog', ...NO_COVER })
    const [game] = (await getDocs(collection(as(OWNER), 'users/ana/games'))).docs

    for (const name of ['games', 'playthroughs', 'goals']) {
      await assertFails(getDocs(collection(client(), `users/ana/${name}`)))
    }
    await assertFails(getDoc(doc(client(), 'users/ana')))
    await assertFails(setDoc(doc(client(), 'users/ana/games/x'), gameData()))
    await assertFails(updateDoc(doc(client(), `users/ana/games/${game!.id}`), { title: 'Outro' }))
    await assertFails(deleteDoc(doc(client(), `users/ana/games/${game!.id}`)))
    await assertFails(setDoc(doc(client(), 'users/ana/goals/2026'), { target: 5 }))
  })

  test('cada um consulta só a própria liberação, e ninguém a altera', async () => {
    const intruder = as('intruso')

    expect(
      (await assertSucceeds(getDoc(doc(as(OWNER), 'allowedEmails/ana@exemplo.com')))).exists(),
    ).toBe(true)
    expect(
      (await assertSucceeds(getDoc(doc(intruder, 'allowedEmails/intruso@exemplo.com')))).exists(),
    ).toBe(false)
    await assertFails(getDoc(doc(as(OWNER), 'allowedEmails/bia@exemplo.com')))
    await assertFails(getDocs(collection(as(OWNER), 'allowedEmails')))
    await assertFails(setDoc(doc(intruder, 'allowedEmails/intruso@exemplo.com'), {}))
    await assertFails(setDoc(doc(as(OWNER), 'allowedEmails/amigo@exemplo.com'), {}))
  })
})

describe('validação', () => {
  test('todo status, plataforma e nível do código é aceito', async () => {
    const db = as(OWNER)

    for (const status of keysOf(GAME_STATUSES)) {
      await assertSucceeds(setDoc(doc(db, `users/ana/games/${status}`), gameData({ status })))
    }
    for (const platform of keysOf(PLATFORMS)) {
      await assertSucceeds(
        setDoc(doc(db, `users/ana/playthroughs/${platform}`), {
          ...ATTRIBUTES,
          platform,
          gameId: 'backlog',
          createdAt: serverTimestamp(),
        }),
      )
    }
    for (const completionLevel of keysOf(COMPLETION_LEVELS)) {
      await assertSucceeds(updateDoc(doc(db, 'users/ana/playthroughs/pc'), { completionLevel }))
    }
  })

  test.each([
    ['título vazio', { title: '' }],
    ['título longo', { title: 'a'.repeat(256) }],
    ['status desconhecido', { status: 'wishlist' }],
    ['capa sem https', { coverUrl: 'http://exemplo.com/a.png' }],
    ['id da RAWG em texto', { rawgId: '7' }],
    ['campo a mais', { admin: true }],
    ['data de criação forjada', { createdAt: new Date(0) }],
  ])('jogo com %s é recusado', async (_, attributes) => {
    await assertFails(setDoc(doc(as(OWNER), 'users/ana/games/x'), gameData(attributes)))
  })

  test.each([
    ['nota 0', { rating: 0 }],
    ['nota 6', { rating: 6 }],
    ['nota quebrada', { rating: 4.5 }],
    ['data em outro formato', { completedAt: '15/03/2026' }],
    ['plataforma desconhecida', { platform: 'mobile' }],
    ['nível desconhecido', { completionLevel: 'half' }],
    ['jogo inexistente', { gameId: 'nenhum' }],
  ])('zerada com %s é recusada', async (_, attributes) => {
    const db = as(OWNER)
    await setDoc(doc(db, 'users/ana/games/hades'), gameData())

    await assertFails(
      setDoc(doc(db, 'users/ana/playthroughs/x'), {
        ...ATTRIBUTES,
        gameId: 'hades',
        createdAt: serverTimestamp(),
        ...attributes,
      }),
    )
  })

  test('meta aceita de 1 a 999, em um ano', async () => {
    const db = as(OWNER)

    await assertSucceeds(setGoal(db, OWNER, 2026, 1))
    await assertSucceeds(setGoal(db, OWNER, 2026, 999))
    await assertFails(setGoal(db, OWNER, 2026, 0))
    await assertFails(setGoal(db, OWNER, 2026, 1000))
    await assertFails(setDoc(doc(db, 'users/ana/goals/este-ano'), { target: 5 }))
    await assertSucceeds(removeGoal(db, OWNER, 2026))
  })

  test('o perfil só guarda o último nível visto', async () => {
    await assertSucceeds(rememberLevel(as(OWNER), OWNER, 3))
    await assertFails(setDoc(doc(as(OWNER), 'users/ana'), { lastSeenLevel: 3, points: 9999 }))
  })
})
