<script setup lang="ts">
import { computed } from 'vue'
import { MONTHS } from '@/domain/dates'
import { countLabel } from '@/domain/text'

const props = defineProps<{
  counts: number[]
  /** Mês em destaque, de 1 a 12. */
  highlight?: number
}>()

const max = computed(() => Math.max(1, ...props.counts))
const summary = computed(
  () =>
    'Zeradas por mês: ' +
    (props.counts
      .flatMap((count, index) => (count ? [`${MONTHS[index]}, ${count}`] : []))
      .join('; ') || 'nenhuma'),
)
</script>

<template>
  <div class="flex h-36 items-end gap-1.5 sm:gap-2" role="img" :aria-label="summary">
    <div
      v-for="(count, index) in counts"
      :key="index"
      class="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
      :title="countLabel(count)"
    >
      <span class="text-[11px] leading-none" :class="count ? 'text-muted' : 'text-transparent'">{{
        count
      }}</span>
      <span
        class="w-full rounded-t"
        :class="index + 1 === highlight ? 'bg-accent' : 'bg-surface-2'"
        :style="{ height: `${Math.max(4, Math.round((count / max) * 100))}%` }"
      />
      <span class="text-[11px] leading-none text-muted">{{ MONTHS[index]?.slice(0, 3) }}</span>
    </div>
  </div>
</template>
