<script setup lang="ts">
import { ref } from 'vue'
import { today } from '@/domain/dates'
import { COMPLETION_LEVELS, PLATFORMS } from '@/domain/enums'
import type { PlaythroughAttributes } from '@/domain/types'
import type { Errors, PlaythroughDraft } from '@/domain/validation'
import AppInput from '../ui/AppInput.vue'
import AppSelect from '../ui/AppSelect.vue'
import FieldError from '../ui/FieldError.vue'

/** O rascunho é um objeto reativo do formulário; os campos escrevem direto nele. */
const draft = defineModel<PlaythroughDraft>({ required: true })

defineProps<{ errors: Errors<keyof PlaythroughAttributes> }>()

const hovered = ref(0)
</script>

<template>
  <div class="space-y-6">
    <div class="grid gap-6 sm:grid-cols-2">
      <div>
        <label for="completed-at" class="block text-sm font-medium text-ink"
          >Data de conclusão</label
        >
        <AppInput
          id="completed-at"
          v-model="draft.completedAt"
          type="date"
          class="mt-1 block w-full"
          :max="today()"
          required
        />
        <FieldError :message="errors.completedAt" />
      </div>

      <div>
        <label for="platform" class="block text-sm font-medium text-ink">Plataforma</label>
        <AppSelect id="platform" v-model="draft.platform" class="mt-1 block w-full" required>
          <option value="" disabled>Selecione…</option>
          <option v-for="(label, value) in PLATFORMS" :key="value" :value="value">
            {{ label }}
          </option>
        </AppSelect>
        <FieldError :message="errors.platform" />
      </div>
    </div>

    <fieldset>
      <legend class="block text-sm font-medium text-ink">Nível de conclusão</legend>
      <div class="mt-2 grid grid-cols-3 gap-2">
        <label v-for="({ label }, value) in COMPLETION_LEVELS" :key="value" class="cursor-pointer">
          <input
            v-model="draft.completionLevel"
            type="radio"
            name="completion-level"
            :value="value"
            class="peer sr-only"
          />
          <span
            class="flex items-center justify-center rounded-lg border border-line bg-surface-2 px-3 py-2.5 text-sm text-muted transition peer-checked:border-accent peer-checked:bg-accent/15 peer-checked:text-ink peer-focus-visible:ring-2 peer-focus-visible:ring-accent"
            >{{ label }}</span
          >
        </label>
      </div>
      <FieldError :message="errors.completionLevel" />
    </fieldset>

    <fieldset>
      <legend class="block text-sm font-medium text-ink">Nota</legend>
      <div class="mt-2 flex items-center gap-1" @mouseleave="hovered = 0">
        <label v-for="star in 5" :key="star" class="cursor-pointer" @mouseenter="hovered = star">
          <input
            v-model="draft.rating"
            type="radio"
            name="rating"
            :value="star"
            class="peer sr-only"
            :aria-label="star === 1 ? '1 estrela' : `${star} estrelas`"
          />
          <span
            class="block rounded text-3xl leading-none transition peer-focus-visible:ring-2 peer-focus-visible:ring-accent"
            :class="(hovered || draft.rating) >= star ? 'text-gold' : 'text-line'"
            aria-hidden="true"
            >★</span
          >
        </label>
      </div>
      <FieldError :message="errors.rating" />
    </fieldset>
  </div>
</template>
