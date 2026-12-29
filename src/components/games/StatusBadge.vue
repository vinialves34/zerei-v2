<script setup lang="ts">
import { GAME_STATUSES, type GameStatus } from '@/domain/enums'

defineProps<{ status: GameStatus }>()

const COLORS: Record<GameStatus, string> = {
  backlog: 'bg-surface-2 text-muted',
  playing: 'bg-ok/15 text-ok',
  paused: 'bg-gold/15 text-gold',
  completed: 'bg-accent/15 text-accent',
  dropped: 'bg-danger/15 text-danger',
}
</script>

<template>
  <span
    class="inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium"
    :class="COLORS[status]"
    >{{ GAME_STATUSES[status] }}</span
  >
</template>
