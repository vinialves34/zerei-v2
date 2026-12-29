<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { useCoverPicker } from '@/composables/useCoverPicker'
import type { Cover } from '@/domain/types'
import AppIcon from '../ui/AppIcon.vue'
import AppInput from '../ui/AppInput.vue'
import FieldError from '../ui/FieldError.vue'

const title = defineModel<string>('title', { required: true })
const cover = defineModel<Cover>('cover', { required: true })

defineProps<{
  /** Títulos já cadastrados, para sugerir. */
  titles?: string[]
  help?: string
  errors: { title?: string; coverUrl?: string }
}>()

const { results, open, loading, unavailable, onTitleInput, choose, setCoverUrl } = useCoverPicker(
  title,
  cover,
)

const root = useTemplateRef('root')
const closeOutside = (event: MouseEvent) => {
  if (!root.value?.contains(event.target as Node)) open.value = false
}

onMounted(() => document.addEventListener('click', closeOutside))
onBeforeUnmount(() => document.removeEventListener('click', closeOutside))
</script>

<template>
  <div ref="root" class="space-y-6" @keydown.escape="open = false">
    <div class="relative">
      <label for="title" class="block text-sm font-medium text-ink">Título</label>
      <div class="relative mt-1">
        <AppInput
          id="title"
          v-model="title"
          type="text"
          class="block w-full pr-10"
          maxlength="255"
          required
          autofocus
          autocomplete="off"
          :list="titles ? 'game-titles' : undefined"
          @input="onTitleInput"
        />
        <span
          v-if="loading"
          class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted"
          role="status"
        >
          <AppIcon name="loader" class="size-4 animate-spin" />
          <span class="sr-only">Buscando jogos na RAWG…</span>
        </span>
      </div>
      <datalist v-if="titles" id="game-titles">
        <option v-for="option in titles" :key="option" :value="option" />
      </datalist>
      <p v-if="help" class="mt-1.5 text-sm text-muted">{{ help }}</p>
      <FieldError :message="errors.title" />

      <div
        v-if="open"
        class="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-line bg-surface shadow-lg"
      >
        <button
          v-for="result in results"
          :key="result.id"
          type="button"
          class="flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left transition hover:bg-surface-2"
          @click="choose(result)"
        >
          <span
            class="flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded bg-surface-2"
          >
            <img
              v-if="result.coverUrl"
              :src="result.coverUrl"
              alt=""
              loading="lazy"
              referrerpolicy="no-referrer"
              class="size-full object-cover"
            />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-sm font-medium">{{ result.name }}</span>
            <span v-if="result.released" class="block text-xs text-muted">{{
              result.released.slice(0, 4)
            }}</span>
          </span>
        </button>
        <p v-if="unavailable" class="px-3 py-2 text-sm text-muted">
          Busca da RAWG indisponível no momento. Você pode colar o link de uma capa abaixo.
        </p>
        <p v-else-if="!results.length" class="px-3 py-2 text-sm text-muted">
          Nenhum jogo encontrado na RAWG. Você pode colar o link de uma capa abaixo.
        </p>
      </div>
    </div>

    <div>
      <label for="cover-url" class="block text-sm font-medium text-ink"
        >URL da capa (opcional)</label
      >
      <div class="mt-1 flex items-center gap-3">
        <AppInput
          id="cover-url"
          :model-value="cover.coverUrl ?? ''"
          type="url"
          class="block w-full min-w-0 flex-1"
          placeholder="https://"
          autocomplete="off"
          @update:model-value="setCoverUrl(String($event))"
        />
        <button
          v-if="cover.coverUrl"
          type="button"
          class="shrink-0 cursor-pointer text-sm text-muted transition hover:text-ink"
          @click="setCoverUrl('')"
        >
          Remover
        </button>
      </div>
      <p class="mt-1.5 text-sm text-muted">
        Busque o título acima para usar a capa da RAWG ou, se não achar, cole o link de uma imagem.
      </p>
      <FieldError :message="errors.coverUrl" />

      <div v-if="cover.coverUrl" class="mt-3 h-28 w-48 overflow-hidden rounded-lg bg-surface-2">
        <img
          :src="cover.coverUrl"
          alt=""
          referrerpolicy="no-referrer"
          class="size-full object-cover"
        />
      </div>
    </div>
  </div>
</template>
