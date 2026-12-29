<script setup lang="ts">
import { computed } from 'vue'
import GameCover from '@/components/games/GameCover.vue'
import PlatinumBadge from '@/components/games/PlatinumBadge.vue'
import RatingStars from '@/components/games/RatingStars.vue'
import AppPage from '@/components/layout/AppPage.vue'
import GoalSummary from '@/components/progress/GoalSummary.vue'
import MonthChart from '@/components/progress/MonthChart.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { formatDayMonth, MONTHS } from '@/domain/dates'
import { COMPLETION_LEVELS, PLATFORMS } from '@/domain/enums'
import { goalProgress } from '@/domain/goals'
import { timeline } from '@/domain/reports'
import { countLabel } from '@/domain/text'
import { useLibraryStore } from '@/stores/library'

const props = defineProps<{ year: number }>()

const library = useLibraryStore()
const months = computed(() => timeline(library.playthroughs, props.year))
const total = computed(() => months.value.flat().length)
const goal = computed(() => goalProgress(library.goals[props.year], total.value))
</script>

<template>
  <AppPage :title="`Linha do tempo de ${year}`" :subtitle="countLabel(total)">
    <RouterLink
      :to="{ name: 'years' }"
      class="mb-4 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink"
    >
      <AppIcon name="arrow-left" class="size-4" />Todos os anos
    </RouterLink>

    <AppCard class="mb-4 p-4 sm:p-5">
      <h2 class="text-sm font-medium text-muted">Meta de {{ year }}</h2>
      <GoalSummary v-if="goal" :progress="goal" :year="year" class="mt-3" />
      <p v-else class="mt-2 text-sm text-muted">Meta anual não definida.</p>
    </AppCard>

    <AppCard class="mb-8 p-4 sm:p-5">
      <MonthChart :counts="months.map((month) => month.length)" />
    </AppCard>

    <ol class="ms-2 space-y-6 border-s border-line">
      <li v-for="(playthroughs, index) in months" :key="index" class="relative ps-6">
        <span
          class="absolute -start-[5px] top-1.5 size-2.5 rounded-full"
          :class="playthroughs.length ? 'bg-accent' : 'bg-line'"
          aria-hidden="true"
        />
        <h2 class="flex items-baseline gap-2">
          <span class="font-semibold">{{ MONTHS[index] }}</span>
          <span class="text-sm text-muted">{{ playthroughs.length }}</span>
        </h2>

        <AppCard v-if="playthroughs.length" class="mt-3 divide-y divide-line">
          <RouterLink
            v-for="playthrough in playthroughs"
            :key="playthrough.id"
            :to="{ name: 'game', params: { id: playthrough.gameId } }"
            class="flex items-center gap-3 px-4 py-3 transition hover:bg-surface-2/50"
          >
            <GameCover :title="playthrough.game.title" :url="playthrough.game.coverUrl" size="sm" />
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5">
                <span class="truncate font-medium">{{ playthrough.game.title }}</span>
                <PlatinumBadge v-if="playthrough.completionLevel === 'platinum'" />
              </div>
              <div class="truncate text-xs text-muted">
                {{ formatDayMonth(playthrough.completedAt) }} ·
                {{ PLATFORMS[playthrough.platform] }} ·
                {{ COMPLETION_LEVELS[playthrough.completionLevel].label }}
              </div>
            </div>
            <RatingStars :value="playthrough.rating" class="text-sm" />
          </RouterLink>
        </AppCard>
      </li>
    </ol>
  </AppPage>
</template>
