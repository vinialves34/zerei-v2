/**
 * Importa os dados da v1 (SQLite) para o Firestore. Sem --write, só mostra o que faria.
 *
 *   npm run import:v1 -- --email voce@gmail.com --project meu-projeto --write
 *
 * A conta precisa ter entrado no sistema ao menos uma vez, para existir no Firebase; a tela
 * de "Acesso não liberado" já basta, porque o script também libera o e-mail.
 *
 * Credencial: GOOGLE_APPLICATION_CREDENTIALS com o caminho da chave de serviço. Nos
 * emuladores, defina FIRESTORE_EMULATOR_HOST e FIREBASE_AUTH_EMULATOR_HOST no lugar.
 *
 * Os ids vêm da v1, então rodar de novo sobrescreve os mesmos documentos em vez de duplicar.
 */
import { DatabaseSync } from 'node:sqlite'
import { parseArgs } from 'node:util'
import { applicationDefault, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'
import { COMPLETION_LEVELS, GAME_STATUSES, PLATFORMS } from '../src/domain/enums.ts'

const { values: options } = parseArgs({
  options: {
    email: { type: 'string' },
    project: { type: 'string' },
    db: { type: 'string', default: '../zerei/database/database.sqlite' },
    /** Id do usuário na v1; só é preciso se mais de um tiver jogos. */
    user: { type: 'string' },
    write: { type: 'boolean', default: false },
  },
})

if (!options.email || !options.project) {
  throw new Error('Informe --email e --project.')
}

const email = options.email
const v1 = new DatabaseSync(options.db, { readOnly: true })
const userId = options.user ? Number(options.user) : onlyUserWithGames()

const games = v1
  .prepare('select id, title, status, rawg_id, cover_url, created_at from games where user_id = ?')
  .all(userId)
  .map((row) => ({
    id: documentId(row.id),
    data: {
      title: String(row.title),
      status: known(GAME_STATUSES, row.status, 'status'),
      rawgId: row.rawg_id === null ? null : Number(row.rawg_id),
      coverUrl: row.cover_url === null ? null : String(row.cover_url),
      createdAt: timestamp(row.created_at),
    },
  }))

// O join deixa de fora as zeradas órfãs, de jogos já apagados na v1.
const playthroughs = v1
  .prepare(
    `select playthroughs.* from playthroughs
     join games on games.id = playthroughs.game_id
     where games.user_id = ?`,
  )
  .all(userId)
  .map((row) => ({
    id: documentId(row.id),
    data: {
      gameId: documentId(row.game_id),
      completedAt: String(row.completed_at).slice(0, 10),
      platform: known(PLATFORMS, row.platform, 'plataforma'),
      rating: Number(row.rating),
      completionLevel: known(COMPLETION_LEVELS, row.completion_level, 'nível de conclusão'),
      createdAt: timestamp(row.created_at),
    },
  }))

const goals = v1
  .prepare('select year, target from yearly_goals where user_id = ?')
  .all(userId)
  .map((row) => ({ id: String(row.year), data: { target: Number(row.target) } }))

const lastSeenLevel = v1
  .prepare('select last_seen_level from users where id = ?')
  .get(userId)?.last_seen_level
const orphans = v1
  .prepare('select count(*) as total from playthroughs where game_id not in (select id from games)')
  .get()?.total

console.log(`Usuário ${userId} da v1 → ${email} em ${options.project}`)
console.log(`  ${games.length} jogos, ${playthroughs.length} zeradas, ${goals.length} metas`)
console.log(`  ${orphans} zeradas órfãs ignoradas`)

if (!options.write) {
  console.log('Nada foi gravado. Rode de novo com --write para importar.')
} else {
  const emulated = Boolean(process.env.FIRESTORE_EMULATOR_HOST)
  const app = initializeApp({
    projectId: options.project,
    ...(!emulated && { credential: applicationDefault() }),
  })
  const db = getFirestore(app)
  const { uid } = await getAuth(app).getUserByEmail(email)
  const owner = db.doc(`users/${uid}`)
  const batch = db.batch()

  batch.set(db.doc(`allowedEmails/${email}`), {})
  for (const { id, data } of games) batch.set(owner.collection('games').doc(id), data)
  for (const { id, data } of playthroughs) batch.set(owner.collection('playthroughs').doc(id), data)
  for (const { id, data } of goals) batch.set(owner.collection('goals').doc(id), data)
  if (lastSeenLevel) batch.set(owner, { lastSeenLevel: Number(lastSeenLevel) })

  await batch.commit()
  console.log('Importação concluída.')
}

function onlyUserWithGames(): number {
  const users = v1.prepare('select distinct user_id from games').all()

  if (users.length !== 1) {
    throw new Error(
      `Informe --user: usuários com jogos na v1: ${users.map((user) => user.user_id).join(', ') || 'nenhum'}.`,
    )
  }

  return Number(users[0]!.user_id)
}

/** Com zeros à esquerda, a ordem dos ids continua a da v1 e serve de desempate. */
function documentId(id: unknown): string {
  return `v1-${String(id).padStart(6, '0')}`
}

/** A v1 grava as datas no fuso de São Paulo, sem indicá-lo. */
function timestamp(value: unknown): Timestamp {
  return Timestamp.fromDate(new Date(`${String(value).replace(' ', 'T')}-03:00`))
}

function known<T extends object>(allowed: T, value: unknown, name: string): keyof T {
  if (!Object.hasOwn(allowed, String(value)))
    throw new Error(`Valor de ${name} desconhecido: ${value}`)

  return value as keyof T
}
