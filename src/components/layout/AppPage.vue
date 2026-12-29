<script setup lang="ts">
import { watchEffect } from 'vue'
import { useFlashStore } from '@/stores/flash'
import { useLibraryStore } from '@/stores/library'
import AppIcon from '../ui/AppIcon.vue'

const props = defineProps<{
  title: string
  subtitle?: string
  /** Quando a própria página desenha o seu título. */
  hideHeader?: boolean
}>()

const flash = useFlashStore()
const library = useLibraryStore()

watchEffect(() => {
  document.title = `${props.title} · Zerei`
})
</script>

<template>
  <header v-if="!hideHeader" class="mb-6 flex flex-wrap items-center justify-between gap-4">
    <div class="min-w-0">
      <h1 class="truncate text-2xl font-semibold tracking-tight">{{ title }}</h1>
      <p v-if="subtitle" class="mt-1 text-sm text-muted">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </header>

  <div
    v-if="library.levelUp"
    class="mb-6 flex items-center justify-between gap-3 rounded-lg border border-gold/40 bg-gold/10 px-4 py-3 text-sm"
    role="status"
  >
    <span class="inline-flex items-center gap-2 text-gold">
      <AppIcon name="trophy" class="size-4" />
      <span
        ><strong class="font-semibold">Subiu de nível!</strong> Você chegou ao nível
        {{ library.levelUp.level }} · {{ library.levelUp.title }}.</span
      >
    </span>
    <button
      type="button"
      class="cursor-pointer text-muted transition hover:text-ink"
      aria-label="Fechar aviso"
      @click="library.levelUp = null"
    >
      ✕
    </button>
  </div>

  <div
    v-if="flash.message"
    class="mb-6 rounded-lg border border-ok/30 bg-ok/10 px-4 py-3 text-sm text-ok"
    role="status"
  >
    {{ flash.message }}
  </div>

  <slot />
</template>
