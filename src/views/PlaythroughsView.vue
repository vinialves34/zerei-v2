<script setup lang="ts">
import { computed } from 'vue'
import GameCover from '@/components/games/GameCover.vue'
import PlatinumBadge from '@/components/games/PlatinumBadge.vue'
import RatingStars from '@/components/games/RatingStars.vue'
import AppPage from '@/components/layout/AppPage.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import FilterTabs from '@/components/ui/FilterTabs.vue'
import ListPagination from '@/components/ui/ListPagination.vue'
import ListSearch from '@/components/ui/ListSearch.vue'
import { useListQuery } from '@/composables/useListQuery'
import { formatDate } from '@/domain/dates'
import { COMPLETION_LEVELS, PLATFORMS, PLAYTHROUGH_SORTS } from '@/domain/enums'
import { paginate } from '@/domain/pagination'
import { listPlaythroughs } from '@/domain/playthroughs'
import { completionsByYear } from '@/domain/reports'
import { useLibraryStore } from '@/stores/library'

const library = useLibraryStore()
const { text, search, sort, page, isFiltered, clear } = useListQuery(PLAYTHROUGH_SORTS, 'date-desc')

const years = computed(() =>
  completionsByYear(library.playthroughs).map(({ year }) => ({
    value: String(year),
    label: String(year),
  })),
)
const year = computed(() => (/^\d{4}$/.test(text('year')) ? text('year') : ''))
const result = computed(() =>
  paginate(
    listPlaythroughs(library.playthroughs, {
      year: Number(year.value),
      search: search.value,
      sort: sort.value,
    }),
    page.value,
  ),
)
</script>

<template>
  <AppPage :title="year ? `Zeradas de ${year}` : 'Zeradas'" subtitle="Tudo o que você terminou">
    <template #actions>
      <AppButton :to="{ name: 'playthrough-create' }" class="max-lg:hidden">
        <AppIcon name="plus" class="size-4" />Registrar zerada
      </AppButton>
    </template>

    <FilterTabs
      name="year"
      label="Filtrar por ano"
      all-label="Todos os anos"
      :current="year"
      :options="years"
    />
    <ListSearch
      v-model:search="search"
      v-model:sort="sort"
      :sorts="PLAYTHROUGH_SORTS"
      :filtered="isFiltered"
      @clear="clear"
    />

    <AppCard class="divide-y divide-line">
      <div
        v-for="playthrough in result.items"
        :key="playthrough.id"
        class="flex items-center gap-3 px-4 py-3"
      >
        <RouterLink
          :to="{ name: 'game', params: { id: playthrough.gameId } }"
          class="flex min-w-0 flex-1 items-center gap-3"
        >
          <GameCover :title="playthrough.game.title" :url="playthrough.game.coverUrl" size="sm" />
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5">
              <span class="truncate font-medium">{{ playthrough.game.title }}</span>
              <PlatinumBadge v-if="playthrough.completionLevel === 'platinum'" />
            </div>
            <div class="truncate text-xs text-muted">
              {{ formatDate(playthrough.completedAt) }} · {{ PLATFORMS[playthrough.platform] }} ·
              {{ COMPLETION_LEVELS[playthrough.completionLevel].label }}
            </div>
          </div>
          <span class="hidden text-sm sm:block"><RatingStars :value="playthrough.rating" /></span>
        </RouterLink>
        <RouterLink
          :to="{ name: 'playthrough-edit', params: { id: playthrough.id } }"
          class="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-surface-2 hover:text-ink"
          :aria-label="`Editar zerada de ${playthrough.game.title}`"
        >
          <AppIcon name="pencil" class="size-4" />
        </RouterLink>
      </div>

      <template v-if="!result.items.length">
        <EmptyState
          v-if="search.trim()"
          title="Nenhuma zerada encontrada"
          :description="`Nada corresponde a “${search.trim()}”. Tente outro título.`"
        />
        <EmptyState
          v-else
          title="Nenhuma zerada registrada"
          description="Quando você terminar um jogo, registre aqui para acompanhar sua jornada."
        >
          <AppButton :to="{ name: 'playthrough-create' }">Registrar zerada</AppButton>
        </EmptyState>
      </template>
    </AppCard>

    <ListPagination :current="result.current" :last-page="result.lastPage" />
  </AppPage>
</template>
