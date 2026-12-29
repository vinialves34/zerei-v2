<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CoverFields from '@/components/games/CoverFields.vue'
import PlaythroughFields from '@/components/games/PlaythroughFields.vue'
import AppPage from '@/components/layout/AppPage.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import FieldError from '@/components/ui/FieldError.vue'
import { useSubmit } from '@/composables/useSubmit'
import { today } from '@/domain/dates'
import { listGames } from '@/domain/games'
import type { Cover, PlaythroughAttributes } from '@/domain/types'
import {
  validateCoverUrl,
  validatePlaythrough,
  validateTitle,
  type Errors,
  type PlaythroughDraft,
} from '@/domain/validation'
import { useFlashStore } from '@/stores/flash'
import { useLibraryStore } from '@/stores/library'

const route = useRoute()
const router = useRouter()
const library = useLibraryStore()
const flash = useFlashStore()
const { busy, failure, submit } = useSubmit()

const title = ref(library.gamesById.get(String(route.query.jogo))?.title ?? '')
const cover = ref<Cover>({ rawgId: null, coverUrl: null })
const draft = reactive<PlaythroughDraft>({
  completedAt: today(),
  platform: '',
  rating: 3,
  completionLevel: 'story',
})
const errors = ref<Errors<'title' | 'coverUrl' | keyof PlaythroughAttributes>>({})
const titles = computed(() => listGames(library.games).map((game) => game.title))

async function save() {
  errors.value = {
    title: validateTitle(title.value),
    coverUrl: validateCoverUrl(cover.value.coverUrl ?? ''),
    ...validatePlaythrough(draft),
  }

  if (Object.values(errors.value).some(Boolean)) return

  const saved = await submit(() =>
    library.registerPlaythrough(title.value, cover.value, draft as PlaythroughAttributes),
  )

  if (saved) {
    flash.showAfterNavigation('Zerada registrada.')
    router.push({ name: 'playthroughs' })
  }
}
</script>

<template>
  <AppPage title="Registrar zerada" subtitle="Cadastre um jogo que você terminou">
    <form class="max-w-xl space-y-6" novalidate @submit.prevent="save">
      <AppCard class="space-y-6 p-5 sm:p-6">
        <CoverFields
          v-model:title="title"
          v-model:cover="cover"
          :titles="titles"
          help="Escolha um jogo já cadastrado, busque na RAWG ou digite um novo título."
          :errors="errors"
        />
        <PlaythroughFields :model-value="draft" :errors="errors" />
      </AppCard>

      <FieldError :message="failure" />
      <div class="flex items-center gap-3">
        <AppButton type="submit" :disabled="busy">{{ busy ? 'Salvando…' : 'Salvar' }}</AppButton>
        <AppButton :to="{ name: 'playthroughs' }" variant="ghost">Cancelar</AppButton>
      </div>
    </form>
  </AppPage>
</template>
