<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSubmit } from '@/composables/useSubmit'
import { goalProgress } from '@/domain/goals'
import { validateGoal } from '@/domain/validation'
import { useFlashStore } from '@/stores/flash'
import { useLibraryStore } from '@/stores/library'
import AppButton from '../ui/AppButton.vue'
import AppCard from '../ui/AppCard.vue'
import AppIcon from '../ui/AppIcon.vue'
import AppInput from '../ui/AppInput.vue'
import FieldError from '../ui/FieldError.vue'
import GoalSummary from './GoalSummary.vue'

const props = defineProps<{ year: number; completed: number }>()

const library = useLibraryStore()
const flash = useFlashStore()
const { busy, failure, submit } = useSubmit()

const progress = computed(() => goalProgress(library.goals[props.year], props.completed))
const editing = ref(false)
const target = ref<string | number>('')
const error = ref<string>()

function edit() {
  target.value = library.goals[props.year] ?? ''
  error.value = undefined
  failure.value = ''
  editing.value = true
}

async function save() {
  error.value = validateGoal(Number(target.value))

  if (error.value) return

  if (await submit(() => library.setGoal(props.year, Number(target.value)))) {
    editing.value = false
    flash.show('Meta atualizada.')
  }
}

async function remove() {
  if (await submit(() => library.removeGoal(props.year))) {
    editing.value = false
    flash.show('Meta removida.')
  }
}
</script>

<template>
  <AppCard class="p-4 sm:p-5">
    <div class="flex items-center justify-between gap-3">
      <h2 class="text-sm font-medium text-muted">Meta de {{ year }}</h2>
      <button
        v-if="progress && !editing"
        type="button"
        class="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted transition hover:bg-surface-2 hover:text-ink"
        :aria-label="`Editar meta de ${year}`"
        @click="edit"
      >
        <AppIcon name="pencil" class="size-4" />
      </button>
    </div>

    <form v-if="editing" class="mt-3" novalidate @submit.prevent="save">
      <label for="goal-target" class="block text-sm font-medium text-ink"
        >Quantos jogos você quer zerar em {{ year }}?</label
      >
      <div class="mt-1 flex flex-wrap items-center gap-2">
        <AppInput
          id="goal-target"
          v-model="target"
          type="number"
          min="1"
          max="999"
          inputmode="numeric"
          class="w-28"
        />
        <AppButton type="submit" :disabled="busy">Salvar</AppButton>
        <AppButton variant="ghost" @click="editing = false">Cancelar</AppButton>
      </div>
      <FieldError :message="error || failure" />
      <button
        v-if="progress"
        type="button"
        class="mt-3 cursor-pointer text-sm text-danger hover:underline"
        :disabled="busy"
        @click="remove"
      >
        Remover meta
      </button>
    </form>

    <GoalSummary v-else-if="progress" :progress="progress" :year="year" class="mt-3" />

    <template v-else>
      <p class="mt-2 text-sm text-muted">
        Defina quantos jogos você quer zerar em {{ year }} e acompanhe o progresso aqui.
      </p>
      <AppButton variant="secondary" class="mt-3" @click="edit">Definir meta</AppButton>
    </template>
  </AppCard>
</template>
