<script setup lang="ts">
const model = defineModel<string>({ required: true })
</script>

<template>
  <select
    v-model="model"
    class="rounded-lg border-line bg-surface-2 text-ink focus:border-accent focus:ring-accent"
  >
    <slot />
  </select>
</template>
