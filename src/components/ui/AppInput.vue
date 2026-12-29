<script setup lang="ts">
// O Vue entrega número quando o campo é do tipo number.
const model = defineModel<string | number>({ required: true })
</script>

<template>
  <input
    v-model="model"
    class="rounded-lg border-line bg-surface-2 text-ink placeholder:text-muted focus:border-accent focus:ring-accent disabled:opacity-50"
  />
</template>
