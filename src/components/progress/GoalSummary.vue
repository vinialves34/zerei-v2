<script setup lang="ts">
import type { GoalProgress } from '@/domain/goals'
import AppIcon from '../ui/AppIcon.vue'
import ProgressBar from './ProgressBar.vue'

defineProps<{ progress: GoalProgress; year: number }>()
</script>

<template>
  <div>
    <div class="flex items-baseline justify-between gap-3">
      <span class="text-2xl font-semibold tracking-tight"
        >{{ progress.completed
        }}<span class="text-base font-normal text-muted">
          de {{ progress.target }} zeradas</span
        ></span
      >
      <span v-if="progress.reached" class="inline-flex items-center gap-1 text-sm text-ok">
        <AppIcon name="trophy" class="size-4" />Meta batida!
      </span>
      <span v-else class="text-sm text-muted">{{
        progress.remaining === 1 ? 'Falta 1' : `Faltam ${progress.remaining}`
      }}</span>
    </div>
    <ProgressBar
      :label="`Progresso da meta de ${year}`"
      :value="progress.completed"
      :max="progress.target"
      :percent="progress.percent"
      :done="progress.reached"
    />
  </div>
</template>
