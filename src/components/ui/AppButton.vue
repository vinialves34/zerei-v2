<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

const { variant = 'primary', type = 'button' } = defineProps<{
  variant?: 'primary' | 'secondary' | 'ghost'
  type?: 'button' | 'submit'
  to?: RouteLocationRaw
}>()

const VARIANTS = {
  primary: 'bg-accent text-accent-ink hover:brightness-110',
  secondary: 'border border-line bg-surface-2 text-ink hover:border-muted',
  ghost: 'text-muted hover:bg-surface-2 hover:text-ink',
}
</script>

<template>
  <component
    :is="to ? 'RouterLink' : 'button'"
    v-bind="to ? { to } : { type }"
    class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-app disabled:cursor-default disabled:opacity-50"
    :class="VARIANTS[variant]"
  >
    <slot />
  </component>
</template>
