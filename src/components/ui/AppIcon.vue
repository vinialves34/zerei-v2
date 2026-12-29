<script setup lang="ts">
import { ICONS, type IconName } from './icons'

defineProps<{ name: IconName }>()
</script>

<template>
  <!-- eslint-disable vue/no-v-html -- conteúdo fixo de icons.ts -->
  <svg
    class="shrink-0"
    :class="{ 'size-5': !String($attrs.class ?? '').includes('size-') }"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    v-html="ICONS[name]"
  />
</template>
