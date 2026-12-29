<script setup lang="ts">
import { computed } from 'vue'
import RatingStars from '@/components/games/RatingStars.vue'
import GameCover from '@/components/games/GameCover.vue'
import PlatinumBadge from '@/components/games/PlatinumBadge.vue'
import AppPage from '@/components/layout/AppPage.vue'
import GoalCard from '@/components/progress/GoalCard.vue'
import MonthChart from '@/components/progress/MonthChart.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import type { IconName } from '@/components/ui/icons'
import AppPill from '@/components/ui/AppPill.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { monthOf, today } from '@/domain/dates'
import { PLATFORMS } from '@/domain/enums'
import { listGames } from '@/domain/games'
import { listPlaythroughs } from '@/domain/playthroughs'
import { timeline } from '@/domain/reports'
import { useLibraryStore } from '@/stores/library'

const library = useLibraryStore()
const year = library.currentYear()

const monthlyCounts = computed(() =>
  timeline(library.playthroughs, year).map((month) => month.length),
)
const completed = computed(() => monthlyCounts.value.reduce((sum, count) => sum + count, 0))
const playing = computed(() => listGames(library.games, { status: 'playing' }))
const recent = computed(() => listPlaythroughs(library.playthroughs).slice(0, 4))

const tiles = computed(() => [
  {
    to: { name: 'year', params: { year } },
    icon: 'trophy' as IconName,
    label: 'Zeradas',
    value: completed.value,
    hint: `em ${year}`,
  },
  {
    to: { name: 'games', query: { status: 'backlog' } },
    icon: 'bookmark' as IconName,
    label: 'Para zerar',
    value: listGames(library.games, { status: 'backlog' }).length,
    hint: 'no backlog',
  },
  {
    to: { name: 'games', query: { status: 'playing' } },
    icon: 'play' as IconName,
    label: 'Jogando',
    value: playing.value.length,
    hint: 'em andamento',
  },
])
</script>

<template>
  <AppPage title="Painel" :subtitle="`Seu progresso em ${year}`">
    <template #actions>
      <AppButton :to="{ name: 'playthrough-create' }" class="max-lg:hidden">
        <AppIcon name="plus" class="size-4" />Registrar zerada
      </AppButton>
    </template>

    <div class="grid grid-cols-3 gap-3">
      <RouterLink
        v-for="tile in tiles"
        :key="tile.label"
        :to="tile.to"
        class="rounded-xl border border-line bg-surface p-3 transition hover:border-muted sm:p-4"
      >
        <div class="flex items-center gap-1.5 text-xs text-muted">
          <AppIcon :name="tile.icon" class="size-4 max-sm:hidden" />{{ tile.label }}
        </div>
        <div class="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{{ tile.value }}</div>
        <div class="text-xs text-muted">{{ tile.hint }}</div>
      </RouterLink>
    </div>

    <GoalCard class="mt-4" :year="year" :completed="completed" />

    <AppCard class="mt-4 p-4 sm:p-5">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-sm font-medium text-muted">Zeradas por mês</h2>
        <RouterLink
          :to="{ name: 'year', params: { year } }"
          class="text-sm text-accent hover:underline"
          >{{ year }}</RouterLink
        >
      </div>
      <MonthChart :counts="monthlyCounts" :highlight="monthOf(today())" />
    </AppCard>

    <section class="mt-8">
      <div class="mb-3 flex items-center justify-between">
        <h2 class="text-lg font-semibold">Últimas zeradas</h2>
        <RouterLink :to="{ name: 'playthroughs' }" class="text-sm text-accent hover:underline"
          >Ver todas</RouterLink
        >
      </div>

      <AppCard v-if="!recent.length">
        <EmptyState
          title="Registre sua primeira zerada"
          description="Cada jogo que você terminar aparece aqui."
        >
          <AppButton :to="{ name: 'playthrough-create' }">Registrar zerada</AppButton>
        </EmptyState>
      </AppCard>
      <div v-else class="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <RouterLink
          v-for="playthrough in recent"
          :key="playthrough.id"
          :to="{ name: 'game', params: { id: playthrough.gameId } }"
          class="group block min-w-0"
        >
          <div class="relative">
            <GameCover
              :title="playthrough.game.title"
              :url="playthrough.game.coverUrl"
              class="transition group-hover:brightness-110"
            />
            <PlatinumBadge
              v-if="playthrough.completionLevel === 'platinum'"
              overlay
              class="absolute right-2 top-2"
            />
          </div>
          <div class="mt-2 truncate text-sm font-medium">{{ playthrough.game.title }}</div>
          <div class="mt-0.5 flex items-center justify-between gap-2 text-xs">
            <AppPill>{{ PLATFORMS[playthrough.platform] }}</AppPill>
            <RatingStars :value="playthrough.rating" />
          </div>
        </RouterLink>
      </div>
    </section>

    <section class="mt-8">
      <h2 class="mb-3 text-lg font-semibold">Jogando agora</h2>
      <AppCard class="divide-y divide-line">
        <RouterLink
          v-for="game in playing"
          :key="game.id"
          :to="{ name: 'game', params: { id: game.id } }"
          class="flex items-center gap-3 px-4 py-3 transition hover:bg-surface-2/50"
        >
          <span class="size-2 shrink-0 rounded-full bg-ok" aria-hidden="true" />
          <span class="min-w-0 flex-1 truncate">{{ game.title }}</span>
          <AppIcon name="chevron-right" class="size-4 text-muted" />
        </RouterLink>
        <EmptyState
          v-if="!playing.length"
          title="Nenhum jogo em andamento"
          description="Mude o status de um jogo do backlog para Jogando."
        />
      </AppCard>
    </section>
  </AppPage>
</template>
