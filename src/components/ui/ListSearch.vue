<script setup lang="ts">
import AppButton from './AppButton.vue'
import AppIcon from './AppIcon.vue'
import AppInput from './AppInput.vue'
import AppSelect from './AppSelect.vue'

const search = defineModel<string>('search', { required: true })
const sort = defineModel<string>('sort', { required: true })

defineProps<{ sorts: Record<string, string>; filtered: boolean }>()
defineEmits<{ clear: [] }>()
</script>

<template>
  <form role="search" class="mb-4 flex flex-col gap-2 sm:flex-row" @submit.prevent>
    <div class="relative flex-1">
      <label for="list-search" class="sr-only">Buscar por título</label>
      <AppIcon
        name="search"
        class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
      />
      <AppInput
        id="list-search"
        v-model="search"
        type="search"
        placeholder="Buscar por título"
        maxlength="100"
        autocomplete="off"
        class="block w-full pl-9"
      />
    </div>

    <label for="list-sort" class="sr-only">Ordenar por</label>
    <AppSelect id="list-sort" v-model="sort" class="sm:w-48">
      <option v-for="(label, value) in sorts" :key="value" :value="value">{{ label }}</option>
    </AppSelect>

    <AppButton v-if="filtered" variant="ghost" @click="$emit('clear')">Limpar</AppButton>
  </form>
</template>
