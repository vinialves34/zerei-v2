<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from './AppIcon.vue'

const light = ref(document.documentElement.dataset.theme === 'light')

function toggle() {
  light.value = !light.value
  const theme = light.value ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme

  try {
    localStorage.setItem('theme', theme)
  } catch {
    // Sem armazenamento, o tema vale só até recarregar.
  }
}
</script>

<template>
  <button
    type="button"
    class="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted transition hover:bg-surface-2 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    :aria-label="light ? 'Usar tema escuro' : 'Usar tema claro'"
    @click="toggle"
  >
    <AppIcon :name="light ? 'moon' : 'sun'" />
  </button>
</template>
