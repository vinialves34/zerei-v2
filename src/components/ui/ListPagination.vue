<script setup lang="ts">
import { useRoute } from 'vue-router'
import AppIcon from './AppIcon.vue'

defineProps<{ current: number; lastPage: number }>()

const route = useRoute()
const to = (page: number) => ({ query: { ...route.query, page: page > 1 ? page : undefined } })

const BASE = 'inline-flex items-center gap-1 rounded-lg border border-line px-3 py-2 text-sm'
const ACTIVE = 'bg-surface-2 transition hover:border-muted'
const DISABLED = 'text-muted opacity-50'
</script>

<template>
  <nav
    v-if="lastPage > 1"
    class="mt-4 flex items-center justify-between gap-3"
    aria-label="Paginação"
  >
    <RouterLink v-if="current > 1" :to="to(current - 1)" rel="prev" :class="[BASE, ACTIVE]">
      <AppIcon name="chevron-left" class="size-4" />Anterior
    </RouterLink>
    <span v-else :class="[BASE, DISABLED]" aria-disabled="true">
      <AppIcon name="chevron-left" class="size-4" />Anterior
    </span>

    <span class="text-sm text-muted">Página {{ current }} de {{ lastPage }}</span>

    <RouterLink v-if="current < lastPage" :to="to(current + 1)" rel="next" :class="[BASE, ACTIVE]">
      Próxima<AppIcon name="chevron-right" class="size-4" />
    </RouterLink>
    <span v-else :class="[BASE, DISABLED]" aria-disabled="true">
      Próxima<AppIcon name="chevron-right" class="size-4" />
    </span>
  </nav>
</template>
