<script setup lang="ts">
import { computed } from 'vue'
import GameCover from '@/components/games/GameCover.vue'
import PlatinumBadge from '@/components/games/PlatinumBadge.vue'
import StatusBadge from '@/components/games/StatusBadge.vue'
import AppPage from '@/components/layout/AppPage.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import FilterTabs from '@/components/ui/FilterTabs.vue'
import ListPagination from '@/components/ui/ListPagination.vue'
import ListSearch from '@/components/ui/ListSearch.vue'
import { useListQuery } from '@/composables/useListQuery'
import { GAME_SORTS, GAME_STATUSES, keysOf, type GameStatus } from '@/domain/enums'
import { listGames } from '@/domain/games'
import { paginate } from '@/domain/pagination'
import { countLabel } from '@/domain/text'
import { useLibraryStore } from '@/stores/library'

const STATUS_OPTIONS = keysOf(GAME_STATUSES).map((value) => ({
  value,
  label: GAME_STATUSES[value],
}))

const library = useLibraryStore()
const { text, search, sort, page, isFiltered, clear } = useListQuery(GAME_SORTS, 'title-asc')

const status = computed(() =>
  Object.hasOwn(GAME_STATUSES, text('status')) ? (text('status') as GameStatus) : null,
)
const result = computed(() => {
  const found = listGames(library.games, {
    status: status.value,
    search: search.value,
    sort: sort.value,
  })
  const { items, ...position } = paginate(found, page.value)

  return {
    ...position,
    items: items.map((game) => {
      const playthroughs = library.playthroughsByGame.get(game.id) ?? []

      return {
        game,
        count: playthroughs.length,
        hasPlatinum: playthroughs.some((item) => item.completionLevel === 'platinum'),
      }
    }),
  }
})
</script>

<template>
  <AppPage title="Meus jogos" subtitle="Seu backlog e tudo o que você já jogou">
    <template #actions>
      <AppButton :to="{ name: 'game-create' }">
        <AppIcon name="plus" class="size-4" />Novo jogo
      </AppButton>
    </template>

    <FilterTabs
      name="status"
      label="Filtrar por status"
      all-label="Todos"
      :current="status ?? ''"
      :options="STATUS_OPTIONS"
    />
    <ListSearch
      v-model:search="search"
      v-model:sort="sort"
      :sorts="GAME_SORTS"
      :filtered="isFiltered"
      @clear="clear"
    />

    <AppCard class="divide-y divide-line">
      <RouterLink
        v-for="{ game, count, hasPlatinum } in result.items"
        :key="game.id"
        :to="{ name: 'game', params: { id: game.id } }"
        class="flex items-center gap-3 px-4 py-3 transition hover:bg-surface-2/50"
      >
        <GameCover :title="game.title" :url="game.coverUrl" size="sm" />
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5">
            <span class="truncate font-medium">{{ game.title }}</span>
            <PlatinumBadge v-if="hasPlatinum" />
          </div>
          <div v-if="count" class="text-xs text-muted">{{ countLabel(count) }}</div>
        </div>
        <StatusBadge :status="game.status" />
      </RouterLink>

      <template v-if="!result.items.length">
        <EmptyState
          v-if="search.trim()"
          title="Nenhum jogo encontrado"
          :description="`Nada corresponde a “${search.trim()}”. Tente outro título.`"
        />
        <EmptyState
          v-else
          title="Nenhum jogo encontrado"
          description="Cadastre os jogos que você quer zerar ou registre uma zerada."
        >
          <AppButton :to="{ name: 'game-create' }">Novo jogo</AppButton>
        </EmptyState>
      </template>
    </AppCard>

    <ListPagination :current="result.current" :last-page="result.lastPage" />
  </AppPage>
</template>
