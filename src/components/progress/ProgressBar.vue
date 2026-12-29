<script setup lang="ts">
defineProps<{ label: string; value: number; max: number; percent: number; done?: boolean }>()
</script>

<template>
  <div
    class="mt-2 h-2 overflow-hidden rounded-full bg-surface-2"
    role="progressbar"
    :aria-label="label"
    aria-valuemin="0"
    :aria-valuemax="max"
    :aria-valuenow="Math.min(value, max)"
  >
    <div
      class="h-full rounded-full transition-all"
      :class="done ? 'bg-ok' : 'bg-accent'"
      :style="{ width: `${percent}%` }"
    />
  </div>
</template>
