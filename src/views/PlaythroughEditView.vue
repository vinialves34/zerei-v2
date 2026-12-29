<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import PlaythroughFields from '@/components/games/PlaythroughFields.vue'
import AppPage from '@/components/layout/AppPage.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import FieldError from '@/components/ui/FieldError.vue'
import { useSubmit } from '@/composables/useSubmit'
import type { PlaythroughAttributes } from '@/domain/types'
import { validatePlaythrough, type Errors, type PlaythroughDraft } from '@/domain/validation'
import { useFlashStore } from '@/stores/flash'
import { useLibraryStore } from '@/stores/library'
import NotFoundView from './NotFoundView.vue'

const props = defineProps<{ id: string }>()

const router = useRouter()
const library = useLibraryStore()
const flash = useFlashStore()
const { busy, failure, submit } = useSubmit()

// A zerada de quando a tela abriu: o formulário não muda sozinho durante a edição.
const playthrough = library.playthroughs.find((item) => item.id === props.id)
const draft = reactive<PlaythroughDraft>({
  completedAt: playthrough?.completedAt ?? '',
  platform: playthrough?.platform ?? '',
  rating: playthrough?.rating ?? 3,
  completionLevel: playthrough?.completionLevel ?? 'story',
})
const errors = ref<Errors<keyof PlaythroughAttributes>>({})

async function save() {
  errors.value = validatePlaythrough(draft)

  if (Object.keys(errors.value).length) return

  if (await submit(() => library.updatePlaythrough(props.id, draft as PlaythroughAttributes))) {
    finish('Zerada atualizada.')
  }
}

async function remove() {
  if (!playthrough || !confirm('Remover esta zerada?')) return

  if (await submit(() => library.removePlaythrough(playthrough))) finish('Zerada removida.')
}

function finish(message: string) {
  flash.showAfterNavigation(message)
  router.push({ name: 'playthroughs' })
}
</script>

<template>
  <NotFoundView v-if="!playthrough" />
  <AppPage v-else title="Editar zerada" :subtitle="playthrough.game.title">
    <form class="max-w-xl space-y-6" novalidate @submit.prevent="save">
      <AppCard class="p-5 sm:p-6">
        <PlaythroughFields :model-value="draft" :errors="errors" />
      </AppCard>

      <FieldError :message="failure" />
      <div class="flex items-center gap-3">
        <AppButton type="submit" :disabled="busy">{{ busy ? 'Salvando…' : 'Salvar' }}</AppButton>
        <AppButton :to="{ name: 'playthroughs' }" variant="ghost">Cancelar</AppButton>
      </div>
    </form>

    <div class="mt-10 max-w-xl border-t border-line pt-6">
      <AppButton variant="ghost" class="text-danger!" :disabled="busy" @click="remove">
        <AppIcon name="trash" class="size-4" />Remover zerada
      </AppButton>
    </div>
  </AppPage>
</template>
