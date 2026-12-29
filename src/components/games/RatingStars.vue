<script setup lang="ts">
defineProps<{ value: number }>()
</script>

<template>
  <span
    class="inline-flex whitespace-nowrap tracking-wide"
    :title="`${value} de 5`"
    role="img"
    :aria-label="`${value} de 5 estrelas`"
  >
    <span class="text-gold" aria-hidden="true">{{ '★'.repeat(value) }}</span><span
      class="text-line"
      aria-hidden="true"
      >{{ '★'.repeat(5 - value) }}</span
    >
  </span>
</template>
