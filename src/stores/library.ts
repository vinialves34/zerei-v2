import { defineStore } from 'pinia'
import { computed, ref, shallowRef, watch } from 'vue'
import { db } from '@/data/firebase'
import * as data from '@/data/library'
import { today, yearOf } from '@/domain/dates'
import type { EditableStatus } from '@/domain/enums'
import { levelProgress, shouldAnnounceLevel, totalPoints } from '@/domain/levels'
import type { PlaythroughWithGame } from '@/domain/playthroughs'
import type { Cover, Game, Goals, Playthrough, PlaythroughAttributes } from '@/domain/types'
import { useAuthStore } from './auth'

/** Todos os dados do usuário em memória, sempre atualizados pelo Firestore. */
export const useLibraryStore = defineStore('library', () => {
  const auth = useAuthStore()

  const loadedGames = shallowRef<Game[] | null>(null)
  const loadedPlaythroughs = shallowRef<Playthrough[] | null>(null)
  const loadedGoals = shallowRef<Goals | null>(null)
  /** undefined enquanto não carrega; null quando nenhum nível foi visto ainda. */
  const lastSeenLevel = ref<number | null | undefined>()
  const failed = ref(false)
  const levelUp = ref<{ level: number; title: string } | null>(null)

  const ready = computed(
    () =>
      loadedGames.value !== null &&
      loadedPlaythroughs.value !== null &&
      loadedGoals.value !== null &&
      lastSeenLevel.value !== undefined,
  )

  const games = computed(() => loadedGames.value ?? [])
  const goals = computed(() => loadedGoals.value ?? {})
  const gamesById = computed(() => new Map(games.value.map((game) => [game.id, game])))

  /** Zeradas com o jogo junto. Uma zerada sem jogo não aparece nem conta. */
  const playthroughs = computed(() =>
    (loadedPlaythroughs.value ?? []).flatMap((playthrough): PlaythroughWithGame[] => {
      const game = gamesById.value.get(playthrough.gameId)

      return game ? [{ ...playthrough, game }] : []
    }),
  )

  const playthroughsByGame = computed(() =>
    Map.groupBy(playthroughs.value, (playthrough) => playthrough.gameId),
  )

  const level = computed(() => levelProgress(totalPoints(playthroughs.value, goals.value)))
  const currentYear = () => yearOf(today())

  let stop: (() => void) | undefined

  function reset() {
    stop?.()
    stop = undefined
    loadedGames.value = null
    loadedPlaythroughs.value = null
    loadedGoals.value = null
    lastSeenLevel.value = undefined
    failed.value = false
    levelUp.value = null
  }

  function listen(uid: string) {
    reset()
    stop = data.listenToLibrary(db, uid, {
      games: (value) => (loadedGames.value = value),
      playthroughs: (value) => (loadedPlaythroughs.value = value),
      goals: (value) => (loadedGoals.value = value),
      lastSeenLevel: (value) => (lastSeenLevel.value = value),
      error: (error) => {
        console.error(error)
        failed.value = true
      },
    })
  }

  function uid(): string {
    if (!auth.user) throw new Error('Nenhum usuário conectado.')

    return auth.user.uid
  }

  watch(
    () => (auth.status === 'ready' ? auth.user?.uid : undefined),
    (id) => (id ? listen(id) : reset()),
    { immediate: true },
  )

  // Só com tudo carregado o nível é real; antes disso ele pareceria ter caído.
  watch(
    () => ready.value && level.value.level !== lastSeenLevel.value,
    (changed) => {
      if (!changed) return

      const { level: current, title } = level.value

      if (shouldAnnounceLevel(lastSeenLevel.value ?? null, current)) {
        levelUp.value = { level: current, title }
      }

      data.rememberLevel(db, uid(), current).catch(console.error)
    },
    { immediate: true },
  )

  return {
    ready,
    failed,
    games,
    goals,
    gamesById,
    playthroughs,
    playthroughsByGame,
    level,
    levelUp,
    currentYear,
    retry: () => listen(uid()),
    createGame: (attributes: Cover & { title: string; status: EditableStatus }) =>
      data.createGame(db, uid(), attributes),
    updateGame: (id: string, attributes: Cover & { title: string; status?: EditableStatus }) =>
      data.updateGame(db, uid(), id, attributes),
    deleteGame: (id: string) => data.deleteGame(db, uid(), id, loadedPlaythroughs.value ?? []),
    registerPlaythrough: (title: string, cover: Cover, attributes: PlaythroughAttributes) =>
      data.registerPlaythrough(db, uid(), games.value, title, cover, attributes),
    updatePlaythrough: (id: string, attributes: PlaythroughAttributes) =>
      data.updatePlaythrough(db, uid(), id, attributes),
    removePlaythrough: (playthrough: PlaythroughWithGame) =>
      data.removePlaythrough(
        db,
        uid(),
        playthrough,
        playthrough.game,
        loadedPlaythroughs.value ?? [],
      ),
    setGoal: (year: number, target: number) => data.setGoal(db, uid(), year, target),
    removeGoal: (year: number) => data.removeGoal(db, uid(), year),
  }
})
