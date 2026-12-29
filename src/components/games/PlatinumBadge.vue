<script setup lang="ts">
import AppIcon from '../ui/AppIcon.vue'

defineProps<{ overlay?: boolean }>()
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center justify-center text-gold"
    :class="{ 'rounded-full bg-app/80 p-1.5 shadow ring-1 ring-gold/40 backdrop-blur': overlay }"
    title="Platina"
    role="img"
    aria-label="Platina"
  >
    <AppIcon name="trophy" class="size-4 fill-gold/25" />
  </span>
</template>
