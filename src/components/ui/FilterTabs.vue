<script setup lang="ts">
import { useRoute } from 'vue-router'

/** Abas que filtram a lista por um parâmetro da URL, preservando busca e ordenação. */
defineProps<{
  name: string
  label: string
  allLabel: string
  current: string
  options: { value: string; label: string }[]
}>()

const route = useRoute()
</script>

<template>
  <nav class="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" :aria-label="label">
    <RouterLink
      v-for="option in [{ value: '', label: allLabel }, ...options]"
      :key="option.value"
      :to="{ query: { ...route.query, page: undefined, [name]: option.value || undefined } }"
      class="shrink-0 rounded-full px-3.5 py-1.5 text-sm transition"
      :class="
        current === option.value
          ? 'bg-accent text-accent-ink'
          : 'bg-surface-2 text-muted hover:text-ink'
      "
      :aria-current="current === option.value ? 'true' : undefined"
      >{{ option.label }}</RouterLink
    >
  </nav>
</template>
