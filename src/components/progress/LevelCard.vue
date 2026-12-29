<script setup lang="ts">
import type { LevelProgress } from '@/domain/levels'
import { formatNumber } from '@/domain/text'
import AppCard from '../ui/AppCard.vue'
import ProgressBar from './ProgressBar.vue'

defineProps<{ level: LevelProgress; year: number; yearPoints: number }>()
</script>

<template>
  <AppCard class="p-5 sm:p-6">
    <div class="flex items-center gap-4">
      <span
        class="flex size-14 shrink-0 flex-col items-center justify-center rounded-full bg-accent/15 text-accent"
        aria-hidden="true"
      >
        <span class="text-[10px] font-medium uppercase leading-none tracking-wide">Nível</span>
        <span class="text-xl font-semibold leading-tight">{{ level.level }}</span>
      </span>
      <div class="min-w-0">
        <p class="text-lg font-semibold tracking-tight">{{ level.title }}</p>
        <p class="text-sm text-muted">
          Nível {{ level.level }} · {{ formatNumber(level.points) }} pontos
        </p>
      </div>
    </div>

    <div class="mt-4 flex items-baseline justify-between gap-3 text-sm text-muted">
      <span
        >{{ formatNumber(level.pointsIntoLevel) }} de
        {{ formatNumber(level.pointsForNextLevel) }} pontos</span
      >
      <span>Faltam {{ formatNumber(level.remaining) }} para o nível {{ level.level + 1 }}</span>
    </div>
    <ProgressBar
      :label="`Progresso até o nível ${level.level + 1}`"
      :value="level.pointsIntoLevel"
      :max="level.pointsForNextLevel"
      :percent="level.percent"
    />

    <p class="mt-4 text-sm text-muted">
      Pontos de {{ year }}:
      <span class="font-medium text-ink">{{ formatNumber(yearPoints) }}</span>
    </p>
  </AppCard>
</template>
