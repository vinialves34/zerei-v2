import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type DocumentData,
  type Firestore,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import type { EditableStatus } from '@/domain/enums'
import { resolveGame } from '@/domain/games'
import type { Cover, Game, Goals, Playthrough, PlaythroughAttributes } from '@/domain/types'

/**
 * Leitura e gravação no Firestore. Toda operação recebe o banco e o dono dos dados; o que
 * envolve mais de um documento vai em lote, para valer tudo ou nada.
 */

const gamesOf = (db: Firestore, uid: string) => collection(db, 'users', uid, 'games')
const playthroughsOf = (db: Firestore, uid: string) => collection(db, 'users', uid, 'playthroughs')
const goalsOf = (db: Firestore, uid: string) => collection(db, 'users', uid, 'goals')

function withId<T>(snapshot: QueryDocumentSnapshot<DocumentData>): T {
  // Antes da resposta do servidor, a data de criação é estimada em vez de vir nula.
  const data = snapshot.data({ serverTimestamps: 'estimate' })

  return { ...data, id: snapshot.id, createdAt: data.createdAt.toMillis() } as T
}

export interface LibraryListener {
  games: (games: Game[]) => void
  playthroughs: (playthroughs: Playthrough[]) => void
  goals: (goals: Goals) => void
  lastSeenLevel: (level: number | null) => void
  error: (error: Error) => void
}

/** Acompanha todos os dados do usuário. Devolve a função que encerra a escuta. */
export function listenToLibrary(db: Firestore, uid: string, listener: LibraryListener) {
  const stops = [
    onSnapshot(
      gamesOf(db, uid),
      (snapshot) => listener.games(snapshot.docs.map((game) => withId<Game>(game))),
      listener.error,
    ),
    onSnapshot(
      playthroughsOf(db, uid),
      (snapshot) =>
        listener.playthroughs(snapshot.docs.map((playthrough) => withId<Playthrough>(playthrough))),
      listener.error,
    ),
    onSnapshot(
      goalsOf(db, uid),
      (snapshot) =>
        listener.goals(
          Object.fromEntries(snapshot.docs.map((goal) => [Number(goal.id), goal.data().target])),
        ),
      listener.error,
    ),
    onSnapshot(
      doc(db, 'users', uid),
      (snapshot) => listener.lastSeenLevel(snapshot.data()?.lastSeenLevel ?? null),
      listener.error,
    ),
  ]

  return () => stops.forEach((stop) => stop())
}

export async function createGame(
  db: Firestore,
  uid: string,
  attributes: Cover & { title: string; status: EditableStatus },
): Promise<string> {
  const game = doc(gamesOf(db, uid))

  await setDoc(game, {
    title: attributes.title.trim(),
    status: attributes.status,
    ...coverFields(attributes),
    createdAt: serverTimestamp(),
  })

  return game.id
}

/** Sem status, o jogo mantém o atual. */
export async function updateGame(
  db: Firestore,
  uid: string,
  id: string,
  attributes: Cover & { title: string; status?: EditableStatus },
): Promise<void> {
  await updateDoc(doc(gamesOf(db, uid), id), {
    title: attributes.title.trim(),
    ...(attributes.status && { status: attributes.status }),
    ...coverFields(attributes),
  })
}

/** Remove o jogo e as suas zeradas: o Firestore não apaga em cascata. */
export async function deleteGame(
  db: Firestore,
  uid: string,
  id: string,
  playthroughs: Playthrough[],
): Promise<void> {
  const batch = writeBatch(db)

  for (const playthrough of playthroughs) {
    if (playthrough.gameId === id) batch.delete(doc(playthroughsOf(db, uid), playthrough.id))
  }

  batch.delete(doc(gamesOf(db, uid), id))

  await batch.commit()
}

/** Registra uma zerada, criando o jogo quando preciso, e marca o jogo como zerado. */
export async function registerPlaythrough(
  db: Firestore,
  uid: string,
  games: Game[],
  title: string,
  chosenCover: Cover,
  attributes: PlaythroughAttributes,
): Promise<void> {
  const { game, cover } = resolveGame(games, title, chosenCover)
  const batch = writeBatch(db)
  const gameRef = game ? doc(gamesOf(db, uid), game.id) : doc(gamesOf(db, uid))

  if (game) {
    batch.update(gameRef, { status: 'completed', ...(cover && coverFields(cover)) })
  } else {
    batch.set(gameRef, {
      title: title.trim(),
      status: 'completed',
      ...coverFields(cover ?? { rawgId: null, coverUrl: null }),
      createdAt: serverTimestamp(),
    })
  }

  batch.set(doc(playthroughsOf(db, uid)), {
    ...playthroughFields(attributes),
    gameId: gameRef.id,
    createdAt: serverTimestamp(),
  })

  await batch.commit()
}

export async function updatePlaythrough(
  db: Firestore,
  uid: string,
  id: string,
  attributes: PlaythroughAttributes,
): Promise<void> {
  await updateDoc(doc(playthroughsOf(db, uid), id), playthroughFields(attributes))
}

/** Remove uma zerada; sem nenhuma restante, o jogo zerado volta para o backlog. */
export async function removePlaythrough(
  db: Firestore,
  uid: string,
  playthrough: Playthrough,
  game: Game,
  playthroughs: Playthrough[],
): Promise<void> {
  const isLast = !playthroughs.some(
    (other) => other.gameId === game.id && other.id !== playthrough.id,
  )
  const batch = writeBatch(db)

  batch.delete(doc(playthroughsOf(db, uid), playthrough.id))

  if (isLast && game.status === 'completed') {
    batch.update(doc(gamesOf(db, uid), game.id), { status: 'backlog' })
  }

  await batch.commit()
}

export async function setGoal(db: Firestore, uid: string, year: number, target: number) {
  await setDoc(doc(goalsOf(db, uid), String(year)), { target })
}

export async function removeGoal(db: Firestore, uid: string, year: number) {
  await deleteDoc(doc(goalsOf(db, uid), String(year)))
}

export async function rememberLevel(db: Firestore, uid: string, level: number) {
  await setDoc(doc(db, 'users', uid), { lastSeenLevel: level })
}

/** Sem capa não sobra id da RAWG. */
function coverFields({ rawgId, coverUrl }: Cover): Cover {
  return coverUrl ? { rawgId, coverUrl } : { rawgId: null, coverUrl: null }
}

function playthroughFields(attributes: PlaythroughAttributes): PlaythroughAttributes {
  const { completedAt, platform, rating, completionLevel } = attributes

  return { completedAt, platform, rating, completionLevel }
}
