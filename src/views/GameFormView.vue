<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import CoverFields from '@/components/games/CoverFields.vue'
import AppPage from '@/components/layout/AppPage.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import FieldError from '@/components/ui/FieldError.vue'
import { useSubmit } from '@/composables/useSubmit'
import { EDITABLE_STATUSES, GAME_STATUSES, type EditableStatus } from '@/domain/enums'
import { findByTitle } from '@/domain/games'
import type { Cover } from '@/domain/types'
import { validateCoverUrl, validateTitle, type Errors } from '@/domain/validation'
import { useFlashStore } from '@/stores/flash'
import { useLibraryStore } from '@/stores/library'
import NotFoundView from './NotFoundView.vue'

/** Sem id, cadastra um jogo novo. */
const props = defineProps<{ id?: string }>()

const router = useRouter()
const library = useLibraryStore()
const flash = useFlashStore()
const { busy, failure, submit } = useSubmit()

const game = props.id ? library.gamesById.get(props.id) : undefined
const isCompleted = game?.status === 'completed'

const title = ref(game?.title ?? '')
const cover = ref<Cover>({ rawgId: game?.rawgId ?? null, coverUrl: game?.coverUrl ?? null })
/** Vazio mantém o jogo como zerado. */
const status = ref<EditableStatus | ''>(
  !game ? 'backlog' : game.status === 'completed' ? '' : game.status,
)
const errors = ref<Errors<'title' | 'coverUrl'>>({})

const cancelTo = computed(() =>
  props.id ? { name: 'game', params: { id: props.id } } : { name: 'games' },
)

function validateUniqueTitle(): string | undefined {
  const existing = findByTitle(library.games, title.value)

  if (existing && existing.id !== props.id) return 'Você já tem um jogo com este título.'
}

async function save() {
  errors.value = {
    title: validateTitle(title.value) ?? validateUniqueTitle(),
    coverUrl: validateCoverUrl(cover.value.coverUrl ?? ''),
  }

  if (Object.values(errors.value).some(Boolean)) return

  let id = props.id
  const saved = await submit(async () => {
    const attributes = { title: title.value, ...cover.value }

    if (id) await library.updateGame(id, { ...attributes, status: status.value || undefined })
    else id = await library.createGame({ ...attributes, status: status.value || 'backlog' })
  })

  if (saved) {
    flash.showAfterNavigation(props.id ? 'Jogo atualizado.' : 'Jogo cadastrado.')
    router.push({ name: 'game', params: { id } })
  }
}
</script>

<template>
  <NotFoundView v-if="id && !game" />
  <AppPage v-else :title="game ? 'Editar jogo' : 'Novo jogo'" :subtitle="game?.title">
    <form class="max-w-xl space-y-6" novalidate @submit.prevent="save">
      <AppCard class="space-y-6 p-5 sm:p-6">
        <CoverFields v-model:title="title" v-model:cover="cover" :errors="errors" />
        <div>
          <label for="status" class="block text-sm font-medium text-ink">Status</label>
          <AppSelect id="status" v-model="status" class="mt-1 block w-full">
            <option v-if="isCompleted" value="">Zerado (manter)</option>
            <option v-for="option in EDITABLE_STATUSES" :key="option" :value="option">
              {{ GAME_STATUSES[option] }}
            </option>
          </AppSelect>
        </div>
      </AppCard>

      <FieldError :message="failure" />
      <div class="flex items-center gap-3">
        <AppButton type="submit" :disabled="busy">{{ busy ? 'Salvando…' : 'Salvar' }}</AppButton>
        <AppButton :to="cancelTo" variant="ghost">Cancelar</AppButton>
      </div>
    </form>
  </AppPage>
</template>
