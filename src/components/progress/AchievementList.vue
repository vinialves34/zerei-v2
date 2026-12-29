<script setup lang="ts">
import type { Achievement } from '@/domain/achievements'
import AppCard from '../ui/AppCard.vue'
import AppIcon from '../ui/AppIcon.vue'

defineProps<{ achievements: Achievement[] }>()
</script>

<template>
  <AppCard class="p-5 sm:p-6">
    <h2 class="text-lg font-semibold tracking-tight">Conquistas</h2>
    <p class="mt-1 text-sm text-muted">
      {{ achievements.filter((item) => item.unlocked).length }} de {{ achievements.length }}
      desbloqueadas
    </p>

    <ul class="mt-4 space-y-3">
      <li
        v-for="item in achievements"
        :key="item.id"
        class="flex items-center gap-3"
        :class="{ 'opacity-50': !item.unlocked }"
      >
        <span
          class="flex size-10 shrink-0 items-center justify-center rounded-full"
          :class="item.unlocked ? 'bg-gold/15 text-gold' : 'bg-surface-2 text-muted'"
        >
          <AppIcon :name="item.icon" />
        </span>
        <div class="min-w-0">
          <p class="text-sm font-medium">{{ item.label }}</p>
          <p class="text-xs text-muted">{{ item.description }}</p>
        </div>
        <span class="sr-only">{{ item.unlocked ? 'Desbloqueada' : 'Bloqueada' }}</span>
      </li>
    </ul>
  </AppCard>
</template>
