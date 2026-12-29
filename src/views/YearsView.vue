<script setup lang="ts">
import { computed } from 'vue'
import AppPage from '@/components/layout/AppPage.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { completionsByYear } from '@/domain/reports'
import { countLabel } from '@/domain/text'
import { useLibraryStore } from '@/stores/library'

const library = useLibraryStore()
const years = computed(() => completionsByYear(library.playthroughs))
</script>

<template>
  <AppPage title="Registros por anos" subtitle="Quantas zeradas em cada ano">
    <AppCard v-if="!years.length">
      <EmptyState
        title="Nenhum ano ainda"
        description="Registre sua primeira zerada para começar a linha do tempo."
      >
        <AppButton :to="{ name: 'playthrough-create' }">Registrar zerada</AppButton>
      </EmptyState>
    </AppCard>
    <div v-else class="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
      <RouterLink
        v-for="{ year, count } in years"
        :key="year"
        :to="{ name: 'year', params: { year } }"
        class="rounded-xl border border-line bg-surface p-5 transition hover:border-muted"
      >
        <div class="text-3xl font-semibold tracking-tight">{{ year }}</div>
        <div class="mt-1 text-sm text-muted">{{ countLabel(count) }}</div>
      </RouterLink>
    </div>
  </AppPage>
</template>
